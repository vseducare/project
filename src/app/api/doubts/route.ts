import { NextRequest } from 'next/server';
import { listDoubts, createDoubt } from '@/lib/db';
import { getSessionUserFromRequest } from '@/lib/auth-server';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/siteConfig';

async function dispatchDoubtToWhatsAppCloud(params: {
  studentName: string;
  classLevel: number;
  subject: string;
  topic: string;
  question: string;
}): Promise<boolean> {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const targetPhone = (process.env.WHATSAPP_ADMIN_PHONE || SITE_CONFIG.whatsappPhone).replace(/\D/g, '');
  if (!accessToken || !phoneNumberId || !targetPhone) return false;

  const lines = [
    'New Written Doubt Alert',
    `Student: ${params.studentName} | Class ${params.classLevel}`,
    `Subject: ${params.subject} (${params.topic})`,
    `Question: ${params.question}`,
  ];

  try {
    const res = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: targetPhone,
        type: 'text',
        text: { body: lines.join('\n') },
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  try {
    const subject = request.nextUrl.searchParams.get('subject') || undefined;
    const search = request.nextUrl.searchParams.get('search') || undefined;
    const status = request.nextUrl.searchParams.get('status') || undefined;

    const doubts = await listDoubts({ subject, search, status });
    return Response.json({ doubts, count: doubts.length });
  } catch {
    return Response.json({ error: 'Failed to load doubts.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getSessionUserFromRequest(request);
    if (!user) {
      return Response.json(
        { error: 'Please log in with OTP before asking a doubt.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      studentName?: string;
      studentEmail?: string;
      classLevel?: number | string;
      subject?: string;
      topic?: string;
      question?: string;
    };

    const studentName = (body.studentName || user.studentName || user.name || '').trim();
    const question = (body.question || '').trim();
    const subject = (body.subject || 'Maths').trim();
    const topicClean = (body.topic || '').trim() || 'General Inquiry';
    const classLevel = Number(body.classLevel || user.studentClass || 10);

    if (!studentName || !question) {
      return Response.json(
        { error: 'Student name and written question are required.' },
        { status: 400 }
      );
    }

    if (Number.isNaN(classLevel) || classLevel < 6 || classLevel > 12) {
      return Response.json(
        { error: 'Class level must be between 6 and 12.' },
        { status: 400 }
      );
    }

    const doubt = await createDoubt({
      studentName,
      studentEmail: body.studentEmail || user.email || user.identifier,
      classLevel,
      subject,
      topic: topicClean,
      question,
    });

    const waLines = [
      'Hi V.S. Sir! New Academic Doubt:',
      `Name: ${studentName}`,
      `Class: Class ${classLevel}`,
      `Subject: ${subject}`,
      `Topic: ${topicClean}`,
      `Question: ${question}`,
    ];
    const whatsappUrl = buildWhatsAppUrl(waLines.join('\n'));

    const whatsappDispatched = await dispatchDoubtToWhatsAppCloud({
      studentName,
      classLevel,
      subject,
      topic: topicClean,
      question,
    });

    return Response.json({ doubt, whatsappUrl, whatsappDispatched }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to submit doubt.' }, { status: 400 });
  }
}
