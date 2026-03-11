import { ApiProperty } from '@nestjs/swagger';

export class CreateOtpDto {
  id?: string;
  @ApiProperty({ example: 'string' })
  phoneNumber: string;
  @ApiProperty({ example: 'string' })
  code: string;
  expiresAt: Date;
}

export class SendOtp {
  @ApiProperty({ example: 'string' })
  phoneNumber: string;
}
