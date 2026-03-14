import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from '../../business_logic/auth/auth.service';
import { RegisterDto } from '../../business_logic/auth/dto/register.dto';
import { VerifyOtpDto } from '../../business_logic/auth/dto/verify-otp.dto';
import { LoginDTO } from '../../business_logic/auth/dto/login.dto';
import { SetPinDto } from '../../business_logic/auth/dto/set-pin.dto';
import { VerifyPinDto } from '../../business_logic/auth/dto/verify-pin.dto';
import { RefreshDto } from '../../business_logic/auth/dto/refresh.dto';
import { JwtAuthGuard } from '../../guards/jwt-auth.guard';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { JwtPayload } from '../../types/jwt-payload.interface';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register — create account + receive OTP code' })
  @ApiBody({ type: RegisterDto })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify OTP after registration' })
  @ApiBody({ type: VerifyOtpDto })
  async verifyOtp(@Body() dto: VerifyOtpDto) {
    return this.authService.verifyOtp(dto);
  }

  @Post('resend-otp')
  @ApiOperation({ summary: 'Resend OTP code' })
  @ApiBody({ schema: { example: { phoneNumber: '+2250700000000' } } })
  async resendOtp(@Body('phoneNumber') phoneNumber: string) {
    return this.authService.resendOtp(phoneNumber);
  }

  @Post('login')
  @ApiOperation({ summary: 'Login with phone number + password' })
  @ApiBody({ type: LoginDTO })
  async login(@Body() dto: LoginDTO) {
    return this.authService.login(dto);
  }

  @Post('set-pin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create or update PIN code' })
  @ApiBody({ type: SetPinDto })
  async setPin(@CurrentUser() user: JwtPayload, @Body() dto: SetPinDto) {
    return this.authService.setPin(user.sub, dto.pinCode);
  }

  @Post('verify-pin')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify PIN at app open' })
  @ApiBody({ type: VerifyPinDto })
  async verifyPin(@CurrentUser() user: JwtPayload, @Body() dto: VerifyPinDto) {
    return this.authService.verifyPin(user.sub, dto.pinCode);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({ type: RefreshDto })
  async refresh(@Body() dto: RefreshDto) {
    return this.authService.refresh(dto.refreshToken);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout' })
  async logout() {
    return this.authService.logout();
  }
}
