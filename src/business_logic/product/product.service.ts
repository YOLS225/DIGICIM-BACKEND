import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { failAction, successAction } from '../../tools/action.dto';
import { paginate } from '../../tools/pagination.dto';

@Injectable()
export class ProductService {
  constructor(private readonly prisma: PrismaService) {}

  async saveProduct(createProductDto: CreateProductDto) {
    try {
      const product = await this.prisma.product.create({
        data: {
          name: createProductDto.name,
          description: createProductDto.description,
          category: createProductDto.category ?? 'cement',
          unit: createProductDto.unit ?? 'T',
          price: createProductDto.price,
          imageUrl: createProductDto.imageUrl,
          stock: createProductDto.stock ?? 0,
          siteId: createProductDto.siteId,
          status: 'active',
        },
      });
      return successAction(product, true, 'Product:Created successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, `Error during product creation: ${e}`);
    }
  }

  async findAll(
    filters?: { siteId?: string; category?: string; search?: string },
    page?: number,
    limit?: number,
  ) {
    const { take, skip } = paginate(page, limit);
    const where: any = { status: 'active' };
    if (filters?.siteId) where.siteId = filters.siteId;
    if (filters?.category) where.category = filters.category;
    if (filters?.search) where.name = { contains: filters.search, mode: 'insensitive' };

    const [data, total] = await Promise.all([
      this.prisma.product.findMany({ where, take, skip, orderBy: { name: 'asc' } }),
      this.prisma.product.count({ where }),
    ]);
    return successAction({ data, total, page: page ?? 1, limit: take }, true, 'Product:find successfully !');
  }

  async findById(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) return failAction(null, false, 'Product not found !');
    return successAction(product, true, 'Product:find successfully !');
  }

  async updateProduct(id: string, updateProductDto: UpdateProductDto) {
    try {
      const product = await this.prisma.product.update({
        where: { id },
        data: {
          name: updateProductDto.name,
          description: updateProductDto.description,
          price: updateProductDto.price,
        },
      });
      return successAction(product, true, 'Product:updated successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, 'Error during product update !');
    }
  }

  async deleteProduct(id: string) {
    try {
      await this.prisma.product.update({
        where: { id },
        data: { status: 'inactive' },
      });
      return successAction(null, true, 'Product:deleted successfully !');
    } catch (e) {
      console.error(e);
      return failAction(null, false, 'Error during product deletion !');
    }
  }
}
