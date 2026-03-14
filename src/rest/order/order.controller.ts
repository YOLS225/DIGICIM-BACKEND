import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { OrderService } from '../../business_logic/order/order.service';
import { CreateOrderDto } from '../../business_logic/order/dto/create-order.dto';
import { UpdateOrderDto } from '../../business_logic/order/dto/update-order.dto';
import { CancelOrderDto } from '../../business_logic/order/dto/cancel-order.dto';
import { ApiBody, ApiOperation, ApiQuery, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { JwtPayload } from '../../types/jwt-payload.interface';
import { PaginationDto } from '../../tools/pagination.dto';

@ApiTags('orders')
@Controller('orders')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: CreateOrderDto })
  @ApiOperation({ summary: 'Create an order (balance deducted automatically)' })
  async create(@CurrentUser() user: JwtPayload, @Body() createOrderDto: CreateOrderDto) {
    return this.orderService.create(user.sub, createOrderDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all orders (admin)' })
  @ApiQuery({ name: 'status', required: false })
  async findAll(@Query('status') status?: string, @Query() pagination?: PaginationDto) {
    return this.orderService.findAll(status, pagination?.page, pagination?.limit);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my orders' })
  @ApiQuery({ name: 'status', required: false })
  async findMine(
    @CurrentUser() user: JwtPayload,
    @Query('status') status?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.orderService.findByUserId(user.sub, status, pagination?.page, pagination?.limit);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get order by id' })
  async findById(@Param('id') id: string) {
    return this.orderService.findById(id);
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: CancelOrderDto })
  @ApiOperation({ summary: 'Cancel own order (balance refunded)' })
  async cancel(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: CancelOrderDto,
  ) {
    return this.orderService.cancel(id, user.sub, dto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: UpdateOrderDto })
  @ApiOperation({ summary: 'Update order status (admin)' })
  async update(
    @Param('id') id: string,
    @Body() updateOrderDto: UpdateOrderDto,
  ) {
    return this.orderService.update(id, updateOrderDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete an order' })
  async remove(@Param('id') id: string) {
    return this.orderService.remove(id);
  }
}
