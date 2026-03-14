import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';

@Injectable()
export class OrderService {
  constructor(private readonly prisma: PrismaService) {}

  private generateReference(): string {
    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `CMD-${year}-${rand}`;
  }

  async create(userId: string, createOrderDto: CreateOrderDto) {
    try {
      const { items, siteId, deliveryAddress, notes } = createOrderDto;

      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) return failAction(null, false, 'User not found !');

      const products = await this.prisma.product.findMany({
        where: { id: { in: items.map((i) => i.productId) } },
      });

      if (products.length !== items.length) {
        return failAction(null, false, 'One or more products not found !');
      }

      const totalAmount = items.reduce((sum, item) => {
        const product = products.find((p) => p.id === item.productId);
        return sum + (product?.price ?? 0) * item.quantity;
      }, 0);

      if (user.balance < totalAmount) {
        return failAction(null, false, 'Insufficient balance !');
      }

      const reference = this.generateReference();
      const tracking = {
        steps: [{ status: 'pending', label: 'Commande reçue', date: new Date().toISOString() }],
      };

      const [order] = await this.prisma.$transaction([
        this.prisma.order.create({
          data: {
            userId,
            reference,
            siteId,
            totalAmount,
            deliveryAddress,
            notes,
            status: 'pending',
            tracking,
            cartItems: {
              create: items.map((item) => {
                const product = products.find((p) => p.id === item.productId);
                return {
                  productId: item.productId,
                  quantity: item.quantity,
                  unitPrice: product?.price ?? 0,
                };
              }),
            },
          },
          include: { cartItems: { include: { product: true } }, site: true },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { balance: { decrement: totalAmount } },
        }),
        this.prisma.transaction.create({
          data: {
            amount: totalAmount,
            label: `Commande ${reference}`,
            transactionType: 'paiement',
            status: 'active',
            userId,
          },
        }),
      ]);

      return successAction(order, true, 'Order:Created successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, `Error during order creation: ${e}`);
    }
  }

  async findAll(status?: string, page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const where: any = {};
    if (status) where.status = status;
    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        take,
        skip,
        include: { cartItems: { include: { product: true } }, site: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Order:find successfully !');
  }

  async findByUserId(userId: string, status?: string, page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const where: any = { userId };
    if (status) where.status = status;
    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        take,
        skip,
        include: { cartItems: { include: { product: true } }, site: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Order:find successfully !');
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { cartItems: { include: { product: true } }, site: true },
    });
    if (!order) return failAction(null, false, 'Order not found !');
    return successAction(order, true, 'Order:find successfully !');
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    try {
      const order = await this.prisma.order.findUnique({ where: { id } });
      if (!order) return failAction(null, false, 'Order not found !');

      if (order.status === 'canceled' || order.status === 'cancelled' || order.status === 'delivered') {
        return failAction(null, false, `Cannot update an order with status "${order.status}"`);
      }

      const isCanceling = updateOrderDto.status === 'canceled';

      const [updatedOrder] = await this.prisma.$transaction([
        this.prisma.order.update({
          where: { id },
          data: { status: updateOrderDto.status },
        }),
        ...(isCanceling
          ? [
              this.prisma.user.update({
                where: { id: order.userId },
                data: { balance: { increment: order.totalAmount } },
              }),
            ]
          : []),
      ]);

      return successAction(updatedOrder, true, 'Order:updated successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, 'Error during order update !');
    }
  }

  async cancel(id: string, userId: string, dto: CancelOrderDto) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) return failAction(null, false, 'Order not found');
    if (order.userId !== userId) return failAction(null, false, 'Forbidden');
    if (order.status === 'canceled' || order.status === 'cancelled') {
      return failAction(null, false, 'Order already cancelled');
    }
    if (order.status === 'delivered') {
      return failAction(null, false, 'Cannot cancel a delivered order');
    }

    const [updatedOrder] = await this.prisma.$transaction([
      this.prisma.order.update({
        where: { id },
        data: { status: 'canceled', cancelReason: dto.reason },
        include: { cartItems: { include: { product: true } }, site: true },
      }),
      this.prisma.user.update({
        where: { id: order.userId },
        data: { balance: { increment: order.totalAmount } },
      }),
    ]);

    return successAction(updatedOrder, true, 'Order cancelled. Balance refunded.');
  }

  async remove(id: string) {
    try {
      await this.prisma.cartItem.deleteMany({ where: { orderId: id } });
      await this.prisma.order.delete({ where: { id } });
      return successAction(null, true, 'Order:deleted successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, 'Error during order deletion !');
    }
  }
}
