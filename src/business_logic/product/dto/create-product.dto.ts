import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsPositive, IsString, IsInt, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ example: 'Ciment Portland CPA 42.5' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Sac de 50kg, idéal pour la construction', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ example: 'cement', required: false })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({ example: 'sac', required: false })
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiProperty({ example: 7500 })
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({ example: 'https://cdn.example.com/product.jpg', required: false })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiProperty({ example: 100, required: false })
  @IsOptional()
  @IsInt()
  @Min(0)
  stock?: number;

  @ApiProperty({ example: 'site-uuid', required: false })
  @IsOptional()
  @IsString()
  siteId?: string;
}
