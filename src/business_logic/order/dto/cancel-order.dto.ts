import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CancelOrderDto {
  @ApiProperty({ example: 'Changed my mind', required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}
