import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { OtpService } from '../../business_logic/otp/otp.service';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SendOtp } from '../../business_logic/otp/dto/create-otp.dto';

@ApiTags('OTP')
@Controller('otp')
export class OtpController {
  constructor(private readonly otpService: OtpService) {}

  @Post()
  @ApiBody({ type: SendOtp })
  @ApiOperation({ summary: 'Send OTP' })
  async create(@Body() sendOtp: SendOtp) {
    return await this.otpService.createOtp(sendOtp);
  }

  @Get('/verify/:phoneNumber/:code')
  @ApiOperation({ summary: 'Verify otp' })
  async verifyOtp(
    @Param('phoneNumber') phoneNumber: string,
    @Param('code') code: string,
  ) {
    return await this.otpService.verifyOtp(phoneNumber, code);
  }
}
