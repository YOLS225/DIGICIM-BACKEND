import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { WalletService } from '../../business_logic/wallet/wallet.service';
import { RechargeDto } from '../../business_logic/wallet/dto/recharge.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { JwtPayload } from '../../types/jwt-payload.interface';
import { PaginationDto } from '../../tools/pagination.dto';

@ApiTags('Wallet')
@Controller('wallet')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletController {
  constructor(private readonly walletService: WalletService) {}

  @Get('balance')
  @ApiOperation({ summary: 'Get wallet balance + monthly stats' })
  async getBalance(@CurrentUser() user: JwtPayload) {
    return this.walletService.getBalance(user.sub);
  }

  @Get('transactions')
  @ApiOperation({ summary: 'Get transactions with optional filters' })
  @ApiQuery({ name: 'type', required: false, enum: ['recharge', 'paiement'] })
  @ApiQuery({ name: 'status', required: false })
  async getTransactions(
    @CurrentUser() user: JwtPayload,
    @Query('type') type?: string,
    @Query('status') status?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.walletService.getTransactions(user.sub, type, status, pagination?.page, pagination?.limit);
  }

  @Post('recharge')
  @ApiOperation({ summary: 'Recharge wallet (mocked — always succeeds)' })
  @ApiBody({ type: RechargeDto })
  async recharge(@CurrentUser() user: JwtPayload, @Body() dto: RechargeDto) {
    return this.walletService.recharge(user.sub, dto);
  }
}
