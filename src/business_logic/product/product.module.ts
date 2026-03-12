import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from '../../rest/product/product.controller';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  controllers: [ProductController],
  providers: [ProductService, PrismaService],
  exports: [ProductService],
})
export class ProductModule {}
