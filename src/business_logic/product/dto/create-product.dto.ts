import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Forfait 1Go' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Description du produit', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 1000 })
  @IsNumber()
  @IsPositive()
  price: number;
}
