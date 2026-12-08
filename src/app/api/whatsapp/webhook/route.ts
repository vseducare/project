import { NextRequest } from 'next/server';
import { createEnquiry } from '@/lib/db';

const AUTO_REPLY_PROMPT = [
  'Welcome to VS Educare! 🎓 Thank you for messaging V.S. Sir.',
  '',
  'Please reply with your details so we can send batch timings & fees:',
  '• Name:',
  '• Class (6–12):',
  '• Board (CBSE / ICSE / International):',
  '• Phone No:',
].join('\n');

/**
 * Meta WhatsApp Cloud API webhook verification (GET)
 */
export async function GET(request: NextRequest) {
  const mode = request.nextUrl.searchParams.get('hub.mode');
  const token = request.nextUrl.searchParams.get('hub.verify_token');
  const challenge = request.nextUrl.searchParams.get('hub.challenge');
  const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || 'vseducare-wa-verify-2026';

  if (mode === 'subscribe' && token === expectedToken && challenge) {
    return new Response(challenge, { status: 200 });
  }
  return Response.json({ error: 'Invalid WhatsApp webhook verification token.' }, { status: 403 });
}

/**
 * Meta WhatsApp Cloud API incoming message receiver + automatic greeting prompt (POST)
 */
export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as {
      entry?: Array<{
        changes?: Array<{
          value?: {
            contacts?: Array<{ profile?: { name?: string }; wa_id?: string }>;
            messages?: Array<{
              from?: string;
              type?: string;
              text?: { body?: string };
            }>;
          };
        }>;
      }>;
    };

    const value = payload.entry?.[0]?.changes?.[0]?.value;
    const msg = value?.messages?.[0];
    if (!msg || !msg.from) {
      return Response.json({ received: true, autoReplied: false });
    }

    const senderPhone = msg.from.replace(/\D/g, '');
    const profileName = value?.contacts?.[0]?.profile?.name || 'WhatsApp User';
    const textBody = msg.text?.body || '';

    // Parse optional structured fields if student replied with Name / Class / Board / Phone No
    const nameMatch = textBody.match(/Name:\s*(.+)/i);
    const classMatch = textBody.match(/Class:\s*(?:Class\s*)?(\d{1,2})/i);
    const boardMatch = textBody.match(/Board:\s*(CBSE|ICSE|International)/i);
    const phoneMatch = textBody.match(/Phone(?:\s*No)?:\s*(\d{10})/i);

    await createEnquiry({
      studentName: nameMatch?.[1]?.trim() || profileName,
      phone: phoneMatch?.[1] || senderPhone.slice(-10) || senderPhone,
      board: boardMatch?.[1] || 'CBSE',
      classLevel: classMatch ? Math.min(12, Math.max(6, Number(classMatch[1]))) : 10,
      message: textBody || 'Started WhatsApp Chat',
      source: 'whatsapp-cloud-webhook',
    });

    // Send automatic WhatsApp Cloud API reply when configured
    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    let autoReplied = false;

    if (accessToken && phoneNumberId) {
      const hasStructuredReply = Boolean(nameMatch || classMatch);
      const replyBody = hasStructuredReply
        ? `Thank you ${nameMatch?.[1]?.trim() || profileName}! We have saved your Class ${
            classMatch?.[1] || '10'
          } (${boardMatch?.[1] || 'CBSE'}) enquiry. V.S. Sir will share the batch link & fee details shortly.`
        : AUTO_REPLY_PROMPT;

      const waRes = await fetch(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: senderPhone,
            type: 'text',
            text: { body: replyBody },
          }),
        }
      );
      autoReplied = waRes.ok;
    }

    return Response.json({ received: true, autoReplied });
  } catch {
    return Response.json({ error: 'Malformed WhatsApp webhook payload.' }, { status: 400 });
  }
}
