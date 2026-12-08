import crypto from 'crypto';
import type { NextRequest } from 'next/server';
import type { UserSession } from '@/context/AuthContext';

export const SESSION_COOKIE_NAME = 'vseducare_session';
export const ADMIN_SESSION_COOKIE_NAME = 'vseducare_admin_session';

export interface AdminSession {
  username: string;
  role: 'admin';
  iat: number;
}

function getSecret(): string {
  return process.env.AUTH_SECRET || 'vseducare-local-dev-secret-2026-keep-private';
}

function getWebhookSecret(): string {
  return process.env.PAYMENT_WEBHOOK_SECRET || 'vseducare-webhook-secret-2026';
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

export function createSessionToken(user: UserSession): string {
  const payload = {
    user,
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getSecret()).update(encodedPayload).digest()
  );
  return `${encodedPayload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null): UserSession | null {
  if (!token || !token.includes('.')) return null;
  try {
    const [encodedPayload, signature] = token.split('.');
    if (!encodedPayload || !signature) return null;

    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', getSecret()).update(encodedPayload).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(base64UrlDecode(encodedPayload)) as {
      user: UserSession;
      exp: number;
    };
    if (!decoded.exp || decoded.exp < Date.now()) {
      return null;
    }
    return decoded.user;
  } catch {
    return null;
  }
}

export function getSessionUserFromRequest(request: NextRequest): UserSession | null {
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function sanitizeNextPath(nextPath: string | null | undefined, fallback = '/student-portal'): string {
  if (!nextPath) return fallback;
  const trimmed = nextPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }
  return trimmed;
}

export function signWebhookPayload(rawPayload: string): string {
  return crypto
    .createHmac('sha256', getWebhookSecret())
    .update(rawPayload)
    .digest('hex');
}

export function verifyWebhookSignature(rawPayload: string, signatureHeader: string | null): boolean {
  if (!signatureHeader) return false;
  try {
    const expected = signWebhookPayload(rawPayload);
    const actualBuf = Buffer.from(signatureHeader.trim());
    const expectedBuf = Buffer.from(expected);
    if (actualBuf.length !== expectedBuf.length) return false;
    return crypto.timingSafeEqual(actualBuf, expectedBuf);
  } catch {
    return false;
  }
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  try {
    const [salt, keyHex] = storedHash.split(':');
    if (!salt || !keyHex) return false;
    const derivedBuf = crypto.scryptSync(password, salt, 64);
    const storedBuf = Buffer.from(keyHex, 'hex');
    if (derivedBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(derivedBuf, storedBuf);
  } catch {
    return false;
  }
}

export function createAdminSessionToken(username: string): string {
  const payload = {
    username,
    role: 'admin' as const,
    iat: Date.now(),
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', getSecret()).update(`admin:${encodedPayload}`).digest()
  );
  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): AdminSession | null {
  if (!token || !token.includes('.')) return null;
  try {
    const [encodedPayload, signature] = token.split('.');
    if (!encodedPayload || !signature) return null;

    const expectedSig = base64UrlEncode(
      crypto.createHmac('sha256', getSecret()).update(`admin:${encodedPayload}`).digest()
    );
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }

    const decoded = JSON.parse(base64UrlDecode(encodedPayload)) as {
      username: string;
      role: 'admin';
      iat: number;
      exp: number;
    };
    if (!decoded.exp || decoded.exp < Date.now() || decoded.role !== 'admin') {
      return null;
    }
    return { username: decoded.username, role: 'admin', iat: decoded.iat };
  } catch {
    return null;
  }
}

export function getAdminSessionFromRequest(request: NextRequest): AdminSession | null {
  const token = request.cookies.get(ADMIN_SESSION_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(token);
}
