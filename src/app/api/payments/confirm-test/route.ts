import { NextRequest } from 'next/server';
import {
  getSessionUserFromRequest,
  getAdminSessionFromRequest,
  signWebhookPayload,
  verifyWebhookSignature,
} from '@/lib/auth-server';
import { findOrderById, submitOrderUtr, verifyOrderByWebhook } from '@/lib/db';
import { sendBookingConfirmationEmails } from '@/lib/email';

/**
 * Server-signed payment verification endpoint for sandbox / UPI UTR settlement.
 * Rejects non-admin users when PAYMENT_GATEWAY_LIVE=true, ensuring production
 * checkouts strictly require an external payment gateway webhook or owner admin.
 */
export async function POST(request: NextRequest) {
  try {
    const admin = getAdminSessionFromRequest(request);
    const user = getSessionUserFromRequest(request);
    if (!admin && !user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }

    if (process.env.PAYMENT_GATEWAY_LIVE === 'true' && !admin) {
      return Response.json(
        { error: 'Live mode enabled: order will unlock automatically after gateway webhook.' },
        { status: 403 }
      );
    }

    const body = (await request.json()) as { orderId?: string; utr?: string };
    if (!body.orderId) {
      return Response.json({ error: 'orderId is required.' }, { status: 400 });
    }

    const existing = await findOrderById(body.orderId);
    if (!existing) {
      return Response.json({ error: 'Order not found.' }, { status: 404 });
    }

    const utr = (body.utr || existing.utr || '').trim();
    if (utr.length < 4) {
      return Response.json(
        { error: 'Please enter a valid UPI UTR / Transaction ID (minimum 4 characters).' },
        { status: 400 }
      );
    }

    await submitOrderUtr(existing.id, utr);

    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      eventId: `evt_srv_${Date.now()}`,
      orderId: existing.id,
      transactionId: utr,
      amount: existing.totalAmount,
    });
    const signature = signWebhookPayload(webhookBody);
    if (!verifyWebhookSignature(webhookBody, signature)) {
      return Response.json({ error: 'Webhook signature generation failed.' }, { status: 500 });
    }

    const result = await verifyOrderByWebhook({
      orderId: existing.id,
      transactionId: utr,
      amount: existing.totalAmount,
      eventId: `evt_srv_${Date.now()}`,
    });

    if (!result) {
      return Response.json({ error: 'Order verification failed.' }, { status: 404 });
    }

    if (result.booking) {
      await sendBookingConfirmationEmails(result.booking);
    }

    return Response.json({
      verified: true,
      order: result.order,
      student: result.student,
      booking: result.booking,
    });
  } catch {
    return Response.json({ error: 'Failed to process payment webhook.' }, { status: 400 });
  }
}
