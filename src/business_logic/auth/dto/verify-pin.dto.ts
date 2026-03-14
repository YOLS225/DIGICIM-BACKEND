import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class VerifyPinDto {
  @ApiProperty({ example: '1234' })
  @IsString()
  @IsNotEmpty()
  pinCode: string;
}
