import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { UserModule } from './business_logic/user/user.module';
import { TransactionModule } from './business_logic/transaction/transaction.module';
import { AppService } from './app.service';
import { OtpModule } from './business_logic/otp/otp.module';
import { OrderModule } from './business_logic/order/order.module';
import { AuthModule } from './business_logic/auth/auth.module';
import { ProductModule } from './business_logic/product/product.module';
import { PrismaModule } from './prisma/prisma.module';
import { PrismaService } from './prisma/prisma.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    UserModule,
    TransactionModule,
    OtpModule,
    OrderModule,
    AuthModule,
    ProductModule,
    PrismaModule,
    ConfigModule.forRoot({ isGlobal: true }),
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
