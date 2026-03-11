import { Module } from '@nestjs/common';
import { UserController } from '../../rest/user/user.controller';
import { UserService } from './user.service';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [UserController],
  providers: [UserService, PrismaService],
})
export class UserModule {}
