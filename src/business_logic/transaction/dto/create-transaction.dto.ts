import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsNumber, IsPositive, IsString } from 'class-validator';
import { $Enums } from '../../../../generated/prisma';
import TransactionType = $Enums.TransactionType;

export class CreateTransactionDto {
  @ApiProperty({ example: 5000 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ example: 'recharge', enum: ['recharge', 'paiement'] })
  @IsEnum(TransactionType)
  transactionType: TransactionType;

  @ApiProperty({ example: 'user-uuid' })
  @IsString()
  @IsNotEmpty()
  userId: string;
}
