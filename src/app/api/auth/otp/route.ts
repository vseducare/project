import { NextRequest } from 'next/server';
import { saveOtpChallenge, recordEmailLog } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      method?: 'phone' | 'email';
      identifier?: string;
    };

    const method = body.method === 'phone' ? 'phone' : 'email';
    const identifier = (body.identifier || '').trim();

    if (method === 'phone') {
      const digits = identifier.replace(/\D/g, '');
      if (digits.length < 10) {
        return Response.json(
          { error: 'Please enter a valid 10-digit mobile number.' },
          { status: 400 }
        );
      }
    } else {
      if (!identifier.includes('@') || !identifier.includes('.')) {
        return Response.json(
          { error: 'Please enter a valid email address.' },
          { status: 400 }
        );
      }
    }

    const demoCode = '2026';
    await saveOtpChallenge(identifier, demoCode);

    if (method === 'email') {
      const resendApiKey = process.env.RESEND_API_KEY;
      const fromEmail = process.env.EMAIL_FROM || 'VS Educare <onboarding@resend.dev>';
      let sentReal = false;

      if (resendApiKey) {
        try {
          const res = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: fromEmail,
              to: [identifier],
              subject: 'Your VS Educare Login OTP Code',
              html: `<p>Your passwordless verification OTP for VS Educare is: <strong>${demoCode}</strong></p>`,
            }),
          });
          sentReal = res.ok;
        } catch {
          sentReal = false;
        }
      }

      await recordEmailLog({
        to: identifier.toLowerCase(),
        recipientRole: 'student',
        subject: 'Your VS Educare Login OTP Code',
        bodyPreview: `Passwordless login OTP issued: ${demoCode}`,
        provider: resendApiKey ? 'resend' : 'outbox-log',
        status: sentReal ? 'sent' : 'logged',
      });
    }

    return Response.json({
      sent: true,
      method,
      identifier,
      expiresInSeconds: 600,
      demoCode,
    });
  } catch {
    return Response.json({ error: 'Invalid request payload.' }, { status: 400 });
  }
}
