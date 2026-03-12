import { Injectable } from '@nestjs/common';

import { CreateTransactionDto } from './dto/create-transaction.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';

@Injectable()
export class TransactionService {
  constructor(private readonly prisma: PrismaService) {}

  async saveTransaction(createTransactionDto: CreateTransactionDto) {
    try {
      const amount = createTransactionDto.amount ?? 0;
      const userId = createTransactionDto.userId ?? '';

      if (createTransactionDto.transactionType === 'paiement') {
        const user = await this.prisma.user.findUnique({ where: { id: userId } });
        if (!user) {
          return failAction(null, false, 'User not found !');
        }
        if (user.balance < amount) {
          return failAction(null, false, 'Insufficient balance !');
        }
      }

      const [createdTransaction] = await this.prisma.$transaction([
        this.prisma.transaction.create({
          data: {
            amount,
            transactionType: createTransactionDto.transactionType,
            status: 'pending',
            userId,
          },
        }),
        this.prisma.user.update({
          where: { id: userId },
          data: {
            balance:
              createTransactionDto.transactionType === 'recharge'
                ? { increment: amount }
                : { decrement: amount },
          },
        }),
      ]);

      return successAction(createdTransaction, true, 'Transaction:Created successfuly !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, `error during action:${e}`);
    }
  }

  async findAll(page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({ take, skip, orderBy: { date: 'desc' } }),
      this.prisma.transaction.count(),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Transaction:find successfuly !');
  }

  async findByUserId(userId: string, page?: number, limit?: number) {
    const { take, skip } = paginate(page, limit);
    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({ where: { userId }, take, skip, orderBy: { date: 'desc' } }),
      this.prisma.transaction.count({ where: { userId } }),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Transaction:find successfuly !');
  }

  async findById(id: string) {
    return successAction(
      await this.prisma.transaction.findUnique({ where: { id } }),
      true,
      'Transaction:find successfuly !',
    );
  }
}
