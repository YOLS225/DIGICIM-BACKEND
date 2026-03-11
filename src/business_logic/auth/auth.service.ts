import { Injectable } from '@nestjs/common';
import { LoginDTO } from './dto/login.dto';
import { PrismaService } from '../../prisma/prisma.service';
import { signJwt } from '../../tools/jwt.utils';
import { failAction, successAction } from '../../tools/action.dto';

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

      const isPinValid = user.pinCode === loginDto.pinCode;

      if (!isPinValid) {
        return failAction(null, false, 'Code PIN Incorrect !');
      }

      const payload = {
        sub: user.id,
        phoneNumber: user.phoneNumber,
      };

      const access_token = signJwt(payload);
      const userLogged = {
        access_token,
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
}
