import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Patch,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ProductService } from '../../business_logic/product/product.service';
import { CreateProductDto } from '../../business_logic/product/dto/create-product.dto';
import { UpdateProductDto } from '../../business_logic/product/dto/update-product.dto';
import { ApiBody, ApiOperation, ApiQuery, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { PaginationDto } from '../../tools/pagination.dto';

@ApiTags('products')
@Controller('products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: CreateProductDto })
  @ApiOperation({ summary: 'Create a product' })
  async saveProduct(@Body() createProductDto: CreateProductDto) {
    return await this.productService.saveProduct(createProductDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all active products with optional filters' })
  @ApiQuery({ name: 'siteId', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  async findAll(
    @Query('siteId') siteId?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return await this.productService.findAll({ siteId, category, search }, pagination?.page, pagination?.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get product by id' })
  async findById(@Param('id') id: string) {
    return await this.productService.findById(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: UpdateProductDto })
  @ApiOperation({ summary: 'Update a product' })
  async updateProduct(
    @Param('id') id: string,
    @Body() updateProductDto: UpdateProductDto,
  ) {
    return await this.productService.updateProduct(id, updateProductDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a product (soft delete)' })
  async deleteProduct(@Param('id') id: string) {
    return await this.productService.deleteProduct(id);
  }
}
