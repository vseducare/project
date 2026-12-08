import { NextRequest } from 'next/server';
import { verifyOrderByWebhook } from '@/lib/db';
import { verifyWebhookSignature } from '@/lib/auth-server';
import { sendBookingConfirmationEmails } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get('x-vs-webhook-signature');

    if (!verifyWebhookSignature(rawBody, signature)) {
      return Response.json(
        { error: 'Invalid or missing payment webhook signature.' },
        { status: 401 }
      );
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      eventId?: string;
      orderId?: string;
      transactionId?: string;
      amount?: number;
    };

    if (
      payload.event !== 'payment.captured' &&
      payload.event !== 'payment.verified'
    ) {
      return Response.json(
        { ignored: true, reason: `Unhandled event ${payload.event || 'unknown'}` },
        { status: 200 }
      );
    }

    if (!payload.orderId) {
      return Response.json({ error: 'Missing orderId in webhook payload.' }, { status: 400 });
    }

    const result = await verifyOrderByWebhook({
      orderId: payload.orderId,
      transactionId: payload.transactionId,
      amount: payload.amount,
      eventId: payload.eventId,
    });

    if (!result) {
      return Response.json({ error: 'Order not found for webhook.' }, { status: 404 });
    }

    if (result.booking) {
      await sendBookingConfirmationEmails(result.booking);
    }

    return Response.json({
      verified: true,
      courseUnlocked: result.order.courseUnlocked,
      order: result.order,
      student: result.student,
      booking: result.booking,
    });
  } catch {
    return Response.json({ error: 'Malformed webhook request.' }, { status: 400 });
  }
}
