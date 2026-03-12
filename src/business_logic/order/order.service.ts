import { Injectable } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';

@Injectable()
export class OrderService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createOrderDto: CreateOrderDto) {
    try {
      const { userId, items } = createOrderDto;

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

      const [order] = await this.prisma.$transaction([
        this.prisma.order.create({
          data: {
            userId,
            totalAmount,
            status: 'pending',
            cartItems: {
              create: items.map((item) => ({
                productId: item.productId,
                quantity: item.quantity,
              })),
            },
          },
          include: { cartItems: { include: { product: true } } },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: { balance: { decrement: totalAmount } },
        }),
      ]);

      return successAction(order, true, 'Order:Created successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, `Error during order creation: ${e}`);
    }
  }

  async findAll(page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        take, skip,
        include: { cartItems: { include: { product: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count(),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Order:find successfully !');
  }

  async findByUserId(userId: string, page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where: { userId },
        take, skip,
        include: { cartItems: { include: { product: true } } },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where: { userId } }),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Order:find successfully !');
  }

  async findById(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { cartItems: { include: { product: true } } },
    });
    if (!order) return failAction(null, false, 'Order not found !');
    return successAction(order, true, 'Order:find successfully !');
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    try {
      const order = await this.prisma.order.findUnique({ where: { id } });
      if (!order) return failAction(null, false, 'Order not found !');

      if (order.status === 'canceled' || order.status === 'delivered') {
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
