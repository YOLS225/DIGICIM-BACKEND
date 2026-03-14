import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive, IsOptional, IsString } from 'class-validator';

export class RechargeDto {
  @ApiProperty({ example: 50000 })
  @IsNumber()
  @IsPositive()
  amount: number;

  @ApiProperty({ example: 'Recharge Orange Money', required: false })
  @IsOptional()
  @IsString()
  label?: string;
}
