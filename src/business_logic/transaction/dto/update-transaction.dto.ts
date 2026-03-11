import { PartialType } from '@nestjs/mapped-types';
import { CreateTransactionDto } from './create-transaction.dto';
import { $Enums, User } from '../../../../generated/prisma';
import TransactionType = $Enums.TransactionType;
import Status = $Enums.Status;

export class UpdateTransactionDto extends PartialType(CreateTransactionDto) {
  id?: string;
  amount?: number;
  date?: Date;
  transactionType: TransactionType;
  status: Status;
  userId?: string;
  user?: User;
}
