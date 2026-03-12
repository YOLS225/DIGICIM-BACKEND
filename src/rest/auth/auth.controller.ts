import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from '../../business_logic/auth/auth.service';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LoginDTO } from '../../business_logic/auth/dto/login.dto';
import { RefreshDto } from '../../business_logic/auth/dto/refresh.dto';

@ApiTags('Authentifications')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'User Authentication' })
  @ApiBody({ type: LoginDTO })
  async login(@Body() loginDto: LoginDTO) {
    return await this.authService.login(loginDto);
  }

  @Post('refresh')
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiBody({ type: RefreshDto })
  async refresh(@Body() body: RefreshDto) {
    return await this.authService.refresh(body.refresh_token);
  }
}
