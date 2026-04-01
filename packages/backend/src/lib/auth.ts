import jwt from 'jsonwebtoken';
import { compare, hash } from 'bcrypt';
import prisma from './prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'omnicrm-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'omnicrm-refresh-secret-change-in-production';
const JWT_EXPIRES_IN = '15m';
const JWT_REFRESH_EXPIRES_IN = '7d';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export async function hashPassword(password: string): Promise<string> {
  return hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  return compare(password, hashedPassword);
}

export function generateAccessToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

export function generateRefreshToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_REFRESH_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
}

export function verifyAccessToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_SECRET) as TokenPayload;
}

export function verifyRefreshToken(token: string): TokenPayload {
  return jwt.verify(token, JWT_REFRESH_SECRET) as TokenPayload;
}

export async function authenticateUser(email: string, password: string): Promise<AuthTokens | null> {
  const user = await prisma.agente.findUnique({
    where: { email },
  });

  if (!user || !user.ativo) {
    return null;
  }

  const isValid = await verifyPassword(password, user.senha);
  if (!isValid) {
    return null;
  }

  const payload: TokenPayload = {
    userId: user.id,
    email: user.email,
    role: user.tipo,
  };

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
}

export async function refreshAccessToken(refreshToken: string): Promise<AuthTokens | null> {
  try {
    const payload = verifyRefreshToken(refreshToken);
    const user = await prisma.agente.findUnique({
      where: { id: payload.userId },
    });

    if (!user || !user.ativo) {
      return null;
    }

    const newPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.tipo,
    };

    return {
      accessToken: generateAccessToken(newPayload),
      refreshToken: generateRefreshToken(newPayload),
    };
  } catch {
    return null;
  }
}