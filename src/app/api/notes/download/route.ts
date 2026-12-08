import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth-server';
import { listOrders } from '@/lib/db';
import {
  createR2PresignedDownloadUrl,
  isR2Configured,
  NOTE_OBJECT_KEYS,
} from '@/lib/r2';

export async function GET(request: NextRequest) {
  const noteId = request.nextUrl.searchParams.get('noteId') || '';
  const orderRef = request.nextUrl.searchParams.get('orderRef') || '';

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = verifySessionToken(token);

  let authorized = Boolean(
    user && (user.role === 'student' || user.role === 'admin' || user.role === 'parent')
  );

  if (!authorized && orderRef) {
    const orders = await listOrders();
    authorized = orders.some(
      (o) =>
        o.orderReference.toLowerCase() === orderRef.trim().toLowerCase() &&
        o.paymentStatus === 'completed'
    );
  }

  // Allow demo student portal downloads locally when R2 is not configured yet
  if (!authorized && isR2Configured) {
    return Response.json(
      { error: 'Please sign in or provide a valid paid Order Reference to download PDFs.' },
      { status: 401 }
    );
  }

  const noteMeta = NOTE_OBJECT_KEYS[noteId] || {
    fileKey: `notes/${noteId || 'vseducare-study-pack'}.pdf`,
    title: noteId || 'VS Educare Study Notes Pack',
  };

  if (isR2Configured) {
    const signedUrl = createR2PresignedDownloadUrl(noteMeta.fileKey, 300);
    if (signedUrl) {
      return Response.json({
        mode: 'r2',
        title: noteMeta.title,
        fileKey: noteMeta.fileKey,
        downloadUrl: signedUrl,
        expiresInSeconds: 300,
      });
    }
  }

  // Local fallback summary download until Cloudflare R2 bucket keys are configured
  const previewText = [
    `VS Educare — Verified Study Material`,
    `Title: ${noteMeta.title}`,
    `Object Key (Cloudflare R2): ${noteMeta.fileKey}`,
    orderRef ? `Order Reference: ${orderRef}` : `Access: Enrolled Student Portal`,
    ``,
    `Note: Upload "${noteMeta.fileKey}" to your Cloudflare R2 bucket and add R2_* variables in .env.local to serve the full PDF file directly via signed edge URL.`,
  ].join('\n');

  return Response.json({
    mode: 'preview',
    title: noteMeta.title,
    fileKey: noteMeta.fileKey,
    previewContent: previewText,
  });
}
