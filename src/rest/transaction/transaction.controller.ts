import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { TransactionService } from '../../business_logic/transaction/transaction.service';
import { CreateTransactionDto } from '../../business_logic/transaction/dto/create-transaction.dto';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Transactions')
@Controller('transactions')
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
  async findAll() {
    return this.transactionService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get transaction by id' })
  async findById(@Param('id') id: string) {
    return await this.transactionService.findById(id);
  }
}
