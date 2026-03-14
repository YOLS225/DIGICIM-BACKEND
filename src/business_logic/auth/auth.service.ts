import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { signJwt, signRefreshToken, verifyRefreshToken } from '../../tools/jwt.utils';
import { failAction, successAction } from '../../tools/action.dto';
import { RegisterDto } from './dto/register.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { LoginDTO } from './dto/login.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private buildTokens(user: { id: string; phoneNumber: string | null }) {
    const payload = { sub: user.id, phoneNumber: user.phoneNumber };
    return {
      accessToken: signJwt(payload),
      refreshToken: signRefreshToken(payload),
    };
  }

  private safeUser(user: any) {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      email: user.email,
      avatar: user.avatar ?? null,
      balance: user.balance,
      pinSet: user.pinCode !== null,
      status: user.status,
    };
  }

  // ─── Register ────────────────────────────────────────────────────────────────

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ phoneNumber: dto.phoneNumber }, { email: dto.email }] },
    });

    if (existing?.phoneNumber === dto.phoneNumber) {
      return failAction(null, false, 'Phone number already exists');
    }
    if (existing?.email === dto.email) {
      return failAction(null, false, 'Email already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const user = await this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        phoneNumber: dto.phoneNumber,
        email: dto.email,
        password: passwordHash,
        balance: 0,
        status: 'pending_verification',
      },
    });

    const { code, expiresAt } = await this.generateOtp(dto.phoneNumber);

    return successAction(
      { userId: user.id, phoneNumber: user.phoneNumber, otpCode: code, otpExpiresAt: expiresAt },
      true,
      'Account created. Please verify your phone number.',
    );
  }

  // ─── Verify OTP ──────────────────────────────────────────────────────────────

  async verifyOtp(dto: VerifyOtpDto) {
    const otp = await this.prisma.oTP.findFirst({
      where: { phoneNumber: dto.phoneNumber, code: dto.code },
    });

    if (!otp) return failAction(null, false, 'Invalid OTP code');
    if (otp.expiresAt < new Date()) return failAction(null, false, 'OTP code expired');

    const user = await this.prisma.user.findFirst({
      where: { phoneNumber: dto.phoneNumber },
    });

    if (!user) return failAction(null, false, 'User not found');

    await Promise.all([
      this.prisma.user.update({ where: { id: user.id }, data: { status: 'active' } }),
      this.prisma.oTP.delete({ where: { id: otp.id } }),
    ]);

    const tokens = this.buildTokens(user);
    return successAction({ ...tokens, user: this.safeUser(user) }, true, 'Phone verified successfully.');
  }

  // ─── Resend OTP ──────────────────────────────────────────────────────────────

  async resendOtp(phoneNumber: string) {
    const user = await this.prisma.user.findFirst({ where: { phoneNumber } });
    if (!user) return failAction(null, false, 'Phone number not found');

    await this.prisma.oTP.deleteMany({ where: { phoneNumber } });
    const { code, expiresAt } = await this.generateOtp(phoneNumber);

    return successAction({ otpCode: code, otpExpiresAt: expiresAt }, true, 'OTP resent.');
  }

  // ─── Login ───────────────────────────────────────────────────────────────────

  async login(dto: LoginDTO) {
    const user = await this.prisma.user.findFirst({ where: { phoneNumber: dto.phoneNumber } });

    if (!user) return failAction(null, false, 'Invalid credentials');

    if (user.status === 'pending_verification') {
      return failAction(null, false, 'Account not verified');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60000);
      return failAction(null, false, `Account locked. Try again in ${minutes} minutes`);
    }

    const isValid = await bcrypt.compare(dto.password, user.password ?? '');

    if (!isValid) {
      const attempts = user.loginAttempts + 1;
      const lockedUntil = attempts >= 5 ? new Date(Date.now() + 15 * 60 * 1000) : null;
      await this.prisma.user.update({
        where: { id: user.id },
        data: { loginAttempts: attempts, lockedUntil },
      });
      return failAction(null, false, attempts >= 5 ? 'Account locked. Try again in 15 minutes' : 'Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { loginAttempts: 0, lockedUntil: null },
    });

    const tokens = this.buildTokens(user);
    return successAction({ ...tokens, user: this.safeUser(user) }, true, 'Login successful.');
  }

  // ─── Set PIN ─────────────────────────────────────────────────────────────────

  async setPin(userId: string, pinCode: string) {
    const hashed = await bcrypt.hash(pinCode, 10);
    await this.prisma.user.update({ where: { id: userId }, data: { pinCode: hashed, pinAttempts: 0, pinLockedUntil: null } });
    return successAction({ pinSet: true }, true, 'PIN set successfully.');
  }

  // ─── Verify PIN ──────────────────────────────────────────────────────────────

  async verifyPin(userId: string, pinCode: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) return failAction(null, false, 'User not found');

    if (user.pinLockedUntil && user.pinLockedUntil > new Date()) {
      const minutes = Math.ceil((user.pinLockedUntil.getTime() - Date.now()) / 60000);
      return failAction(null, false, `PIN locked. Try again in ${minutes} minutes`);
    }

    if (!user.pinCode) return failAction(null, false, 'PIN not set');

    const isValid = await bcrypt.compare(pinCode, user.pinCode);

    if (!isValid) {
      const attempts = user.pinAttempts + 1;
      const pinLockedUntil = attempts >= 3 ? new Date(Date.now() + 30 * 60 * 1000) : null;
      await this.prisma.user.update({ where: { id: userId }, data: { pinAttempts: attempts, pinLockedUntil } });
      return failAction(null, false, attempts >= 3 ? 'PIN locked. Try again in 30 minutes' : 'Invalid PIN');
    }

    await this.prisma.user.update({ where: { id: userId }, data: { pinAttempts: 0, pinLockedUntil: null } });
    return successAction({ verified: true }, true, 'PIN verified.');
  }

  // ─── Refresh ─────────────────────────────────────────────────────────────────

  async refresh(token: string) {
    const payload = verifyRefreshToken(token);
    if (!payload) return failAction(null, false, 'Invalid or expired refresh token');

    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user || user.status === 'inactive') return failAction(null, false, 'User not found or inactive');

    const tokens = this.buildTokens(user);
    return successAction(tokens, true, 'Token refreshed successfully.');
  }

  // ─── Logout ──────────────────────────────────────────────────────────────────

  async logout() {
    return successAction(null, true, 'Logged out.');
  }

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  private async generateOtp(phoneNumber: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
    await this.prisma.oTP.create({ data: { code, phoneNumber, expiresAt } });
    return { code, expiresAt };
  }
}
