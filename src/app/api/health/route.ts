import { NextRequest } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase';
import { isR2Configured } from '@/lib/r2';

export async function GET(request: NextRequest) {
  // Access request.nextUrl so Next 16 cacheComponents evaluates at request time
  const check = request.nextUrl.searchParams.get('check') || 'ping';
  return Response.json({
    status: 'ok',
    service: 'vseducare-backend',
    check,
    database: isSupabaseConfigured ? 'supabase' : 'local-json',
    storage: isR2Configured ? 'cloudflare-r2' : 'local-preview',
    timestamp: new Date().toISOString(),
  });
}
