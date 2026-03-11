import { Module } from '@nestjs/common';
import { OrderService } from './order.service';
import { OrderController } from '../../rest/order/order.controller';

@Module({
  controllers: [OrderController],
  providers: [OrderService],
})
export class OrderModule {}
