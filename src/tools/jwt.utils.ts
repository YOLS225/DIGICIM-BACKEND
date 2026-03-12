import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService();

const SECRET = configService.get('JWT_SECRET') || 'defaultSecret';
const REFRESH_SECRET = configService.get('JWT_REFRESH_SECRET') || 'defaultRefreshSecret';

export function signJwt(payload: object): string {
  return jwt.sign(payload, SECRET, {
    expiresIn: configService.get('JWT_EXPIRES_IN') || 3600,
  });
}

export function signRefreshToken(payload: object): string {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}

export function verifyJwt(token: string): any {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): any {
  try {
    return jwt.verify(token, REFRESH_SECRET);
  } catch {
    return null;
  }
}
