import { Injectable } from '@nestjs/common';
import { LoginDTO } from './dto/login.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { signJwt, signRefreshToken, verifyRefreshToken } from '../../tools/jwt.utils';
import { failAction, successAction } from '../../tools/action.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}
  async login(loginDto: LoginDTO) {
    try {
      const user = await this.prisma.user.findFirst({
        where: {
          phoneNumber: loginDto.phoneNumber,
        },
      });

      if (!user) {
        return failAction(null, false, 'Phone number not found !');
      }

      const isPinValid = await bcrypt.compare(loginDto.pinCode, user.pinCode ?? '');

      if (!isPinValid) {
        return failAction(null, false, 'Code PIN Incorrect !');
      }

      const payload = {
        sub: user.id,
        phoneNumber: user.phoneNumber,
      };

      const access_token = signJwt(payload);
      const refresh_token = signRefreshToken(payload);
      const userLogged = {
        access_token,
        refresh_token,
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          phoneNumber: user.phoneNumber,
          email: user.email,
          balance: user.balance,
          status: user.status,
        },
      };

      return successAction(
        userLogged,
        true,
        'Authentification successfully logged in',
      );
    } catch (e) {
      console.error(e);
    }
  }

  async refresh(token: string) {
    const payload = verifyRefreshToken(token);
    if (!payload) return failAction(null, false, 'Invalid or expired refresh token');

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.status === 'inactive') {
      return failAction(null, false, 'User not found or inactive');
    }

    const newPayload = { sub: user.id, phoneNumber: user.phoneNumber };
    return successAction(
      { access_token: signJwt(newPayload), refresh_token: signRefreshToken(newPayload) },
      true,
      'Token refreshed successfully',
    );
  }
}
