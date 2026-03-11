import { $Enums, User } from '../../../../generated/prisma';
import TransactionType = $Enums.TransactionType;
import Status = $Enums.Status;
import { ApiProperty } from '@nestjs/swagger';

export class CreateTransactionDto {
  id?: string;
  @ApiProperty({ example: 0 })
  amount?: number;
  date?: Date;
  @ApiProperty({ example: 'paiement' })
  transactionType: TransactionType;
  status: Status;
  @ApiProperty({ example: 'string' })
  userId?: string;
  user?: User | undefined;
}
