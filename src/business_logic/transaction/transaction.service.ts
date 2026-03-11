import { Injectable } from '@nestjs/common';

import { CreateTransactionDto } from './dto/create-transaction.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';

@Injectable()
export class TransactionService {
  constructor(private readonly prisma: PrismaService) {}

  async saveTransaction(createTransactionDto: CreateTransactionDto) {
    try {
      const createdTransaction = await this.prisma.transaction.create({
        data: {
          amount: createTransactionDto.amount ?? 0,
          transactionType: createTransactionDto.transactionType,
          date: createTransactionDto.date,
          status: createTransactionDto.status ?? 'pending',
          userId: createTransactionDto.userId ?? '',
        },
      });

      if (createdTransaction) {
        return successAction(
          createdTransaction,
          true,
          'Transaction:Created successfuly !',
        );
      }

      return failAction(null, false, 'Error during transaction save !');
    } catch (e) {
      console.error(e);
      return `error during action:${e}`;
    }
  }

  async findAll() {
    return successAction(
      await this.prisma.transaction.findMany(),
      true,
      'Transaction:find successfuly !',
    );
  }

  async findById(id: string) {
    return successAction(
      await this.prisma.transaction.findUnique({
        where: {
          id: id, // ou simplement `id` au lieu de `${id}`
        },
      }),
      true,
      'Transaction:find successfuly !',
    );
  }
}
