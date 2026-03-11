import { Module } from '@nestjs/common';
import { OtpService } from './otp.service';
import { OtpController } from '../../rest/otp/otp.controller';
import { PrismaService } from '../../prisma/prisma.service';
import { UserService } from '../user/user.service';

@Module({
  controllers: [OtpController],
  providers: [OtpService, PrismaService, UserService],
})
export class OtpModule {}
