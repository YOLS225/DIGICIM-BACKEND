import { Controller, Get, Post, Body, Param, UseGuards, Query } from '@nestjs/common';
import { TransactionService } from '../../business_logic/transaction/transaction.service';
import { CreateTransactionDto } from '../../business_logic/transaction/dto/create-transaction.dto';
import { ApiBody, ApiOperation, ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { JwtPayload } from '../../types/jwt-payload.interface';
import { PaginationDto } from '../../tools/pagination.dto';

@ApiTags('Transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post()
  @ApiBody({ type: CreateTransactionDto })
  @ApiOperation({ summary: 'Create transaction' })
  async saveTransaction(@Body() createTransactionDto: CreateTransactionDto) {
    return await this.transactionService.saveTransaction(createTransactionDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all transactions' })
  async findAll(@Query() pagination: PaginationDto) {
    return this.transactionService.findAll(pagination.page, pagination.limit);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get transactions of the authenticated user' })
  async findMine(@CurrentUser() user: JwtPayload, @Query() pagination: PaginationDto) {
    return this.transactionService.findByUserId(user.sub, pagination.page, pagination.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by id' })
  async findById(@Param('id') id: string) {
    return await this.transactionService.findById(id);
  }
}
