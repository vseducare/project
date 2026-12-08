import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE_NAME,
  createAdminSessionToken,
  getAdminSessionFromRequest,
} from '@/lib/auth-server';
import {
  getAdminCredentialsStatus,
  setupAdminCredentials,
  verifyAdminLogin,
  updateAdminCredentials,
} from '@/lib/db';

export async function GET(request: NextRequest) {
  const admin = getAdminSessionFromRequest(request);
  const status = await getAdminCredentialsStatus();
  return Response.json({
    authenticated: Boolean(admin),
    admin: admin ? { username: admin.username, role: 'admin' } : null,
    configured: status.configured,
    source: status.source,
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      action?: 'setup' | 'login' | 'change_credentials';
      username?: string;
      password?: string;
      setupKey?: string;
      currentPassword?: string;
      newUsername?: string;
      newPassword?: string;
    };

    const action = body.action || 'login';

    if (action === 'setup') {
      if (process.env.ADMIN_SETUP_KEY && body.setupKey !== process.env.ADMIN_SETUP_KEY) {
        return Response.json({ error: 'Invalid setup authorization key.' }, { status: 403 });
      }
      const created = await setupAdminCredentials(body.username || '', body.password || '');
      const token = createAdminSessionToken(created.username);
      const res = NextResponse.json({
        ok: true,
        authenticated: true,
        admin: { username: created.username, role: 'admin' },
      });
      res.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 24 * 60 * 60,
      });
      return res;
    }

    if (action === 'change_credentials') {
      const existing = getAdminSessionFromRequest(request);
      if (!existing) {
        return Response.json({ error: 'Admin authentication required.' }, { status: 401 });
      }
      const updated = await updateAdminCredentials({
        currentPassword: body.currentPassword || '',
        newUsername: body.newUsername,
        newPassword: body.newPassword,
      });
      const token = createAdminSessionToken(updated.username);
      const res = NextResponse.json({
        ok: true,
        admin: { username: updated.username, role: 'admin' },
      });
      res.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 24 * 60 * 60,
      });
      return res;
    }

    // Standard login
    const verified = await verifyAdminLogin(body.username || '', body.password || '');
    if (!verified.ok || !verified.username) {
      return Response.json({ error: 'Invalid admin username or password.' }, { status: 401 });
    }

    const token = createAdminSessionToken(verified.username);
    const res = NextResponse.json({
      ok: true,
      authenticated: true,
      admin: { username: verified.username, role: 'admin' },
    });
    res.cookies.set(ADMIN_SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 24 * 60 * 60,
    });
    return res;
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'ADMIN_ALREADY_CONFIGURED') {
      return Response.json(
        { error: 'Owner admin account is already configured. Please sign in.' },
        { status: 409 }
      );
    }
    if (code === 'INVALID_USERNAME') {
      return Response.json({ error: 'Username must be at least 3 characters.' }, { status: 400 });
    }
    if (code === 'WEAK_PASSWORD') {
      return Response.json({ error: 'Password must be at least 6 characters.' }, { status: 400 });
    }
    if (code === 'INVALID_CURRENT_PASSWORD') {
      return Response.json({ error: 'Current password is incorrect.' }, { status: 401 });
    }
    if (code === 'MANAGED_BY_ENV') {
      return Response.json(
        { error: 'Admin credentials are locked to environment variables.' },
        { status: 403 }
      );
    }
    return Response.json({ error: 'Admin authentication error.' }, { status: 400 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true, authenticated: false });
  res.cookies.delete(ADMIN_SESSION_COOKIE_NAME);
  return res;
}
