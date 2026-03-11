import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { $Enums } from '../../../../generated/prisma';
import Status = $Enums.Status;
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  id?: string;
  @ApiProperty({ example: 'string' })
  firstName?: string;
  @ApiProperty({ example: 'string' })
  lastName?: string;
  @ApiProperty({ example: 'string' })
  email?: string;
  @ApiProperty({ example: 'string' })
  phoneNumber?: string;
  @ApiProperty({ example: 'string' })
  pinCode?: string;
  @ApiProperty({ example: 0 })
  balance?: number;
  createdAt?: Date;
  status?: Status;
}
