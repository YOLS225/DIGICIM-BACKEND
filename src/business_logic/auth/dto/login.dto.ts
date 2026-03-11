import { ApiProperty } from '@nestjs/swagger';

export class LoginDTO {
  @ApiProperty({ example: 'string' })
  phoneNumber: string;
  @ApiProperty({ example: 'string' })
  pinCode: string;
}
