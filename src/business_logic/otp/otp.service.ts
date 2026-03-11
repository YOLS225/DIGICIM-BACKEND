import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SendOtp } from './dto/create-otp.dto';
import { failAction, successAction } from '../../tools/action.dto';

@Injectable()
export class OtpService {
  constructor(private readonly prisma: PrismaService) {}

  async createOtp(sendOtp: SendOtp) {
    // Générer un code OTP de 6 chiffres
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    // Calculer l'expiration dans 3 minutes
    const expiresAt = new Date(Date.now() + 3 * 60 * 1000);

    try {
      const user = await this.prisma.user.findFirst({
        where: {
          phoneNumber: sendOtp.phoneNumber,
        },
      });

      if (!user) {
        return failAction(null, false, 'Phone number not found !');
      }

      const otp = await this.prisma.oTP.create({
        data: {
          code,
          phoneNumber: sendOtp.phoneNumber,
          expiresAt,
        },
      });

      if (otp) {
        return successAction(otp, true, 'OTP sent successfully !');
      }

      return failAction(null, false, 'Error during OTP creation !');
    } catch (e) {
      console.error(e);
      return {
        message: `Error during action: ${e}`,
      };
    }
  }
  async verifyOtp(phoneNumber: string, code: string) {
    const otp = await this.prisma.oTP.findFirst({
      where: {
        phoneNumber,
        code,
      },
    });

    if (!otp) {
      return failAction(null, false, 'Code OTP invalide!');
    }

    const now = new Date();
    if (otp.expiresAt < now) {
      return failAction(null, false, 'Code OTP expiré!');
    }

    return successAction(null, true, 'Code OTP valide !');
  }
}
