import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';
import { RechargeDto } from './dto/recharge.dto';

@Injectable()
export class WalletService {
  constructor(private readonly prisma: PrismaService) {}

  async getBalance(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return failAction(null, false, 'User not found');

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [monthlyIn, monthlyOut] = await Promise.all([
      this.prisma.transaction.aggregate({
        where: { userId, transactionType: 'recharge', date: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
      this.prisma.transaction.aggregate({
        where: { userId, transactionType: 'paiement', date: { gte: startOfMonth } },
        _sum: { amount: true },
      }),
    ]);

    return successAction(
      {
        balance: user.balance,
        monthlyIn: monthlyIn._sum.amount ?? 0,
        monthlyOut: monthlyOut._sum.amount ?? 0,
      },
      true,
      'Balance retrieved.',
    );
  }

  async getTransactions(
    userId: string,
    type?: string,
    status?: string,
    page?: number,
    limit?: number,
  ) {
    const { take, skip } = paginate(page, limit);
    const where: any = { userId };
    if (type) where.transactionType = type;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({ where, take, skip, orderBy: { date: 'desc' } }),
      this.prisma.transaction.count({ where }),
    ]);

    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Transactions retrieved.');
  }

  async recharge(userId: string, dto: RechargeDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return failAction(null, false, 'User not found');

    const [transaction] = await this.prisma.$transaction([
      this.prisma.transaction.create({
        data: {
          amount: dto.amount,
          label: dto.label ?? 'Recharge',
          transactionType: 'recharge',
          status: 'active',
          userId,
        },
      }),
      this.prisma.user.update({
        where: { id: userId },
        data: { balance: { increment: dto.amount } },
      }),
    ]);

    const newBalance = user.balance + dto.amount;
    return successAction(
      { transaction, newBalance },
      true,
      `Recharge of ${dto.amount} FCFA successful.`,
    );
  }
}
