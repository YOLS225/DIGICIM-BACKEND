import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { $Enums } from '../../../../generated/prisma';
import Status = $Enums.Status;

export class UpdateUserDto {
  @ApiProperty({ example: 'Jean' })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ example: 'Dupont' })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({ example: 'jean.dupont@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiProperty({ example: '+2250700000000' })
  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @ApiProperty({ example: '1234' })
  @IsOptional()
  @IsString()
  @MinLength(4)
  pinCode?: string;
}
