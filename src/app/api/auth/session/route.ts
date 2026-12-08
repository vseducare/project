import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth-server';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(token);

  if (!user) {
    return Response.json({ authenticated: false, user: null });
  }
  return Response.json({ authenticated: true, user });
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false, user: null });
  response.cookies.delete(SESSION_COOKIE_NAME);
  return response;
}
