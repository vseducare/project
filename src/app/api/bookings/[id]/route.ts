import { NextRequest } from 'next/server';
import { rescheduleClassBooking, cancelClassBooking } from '@/lib/db';
import { getSessionUserFromRequest, getAdminSessionFromRequest } from '@/lib/auth-server';
import { sendBookingConfirmationEmails } from '@/lib/email';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = getAdminSessionFromRequest(request);
    const user = getSessionUserFromRequest(request);
    if (!admin && !user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = (await request.json()) as { newSlotId?: string };
    if (!body.newSlotId) {
      return Response.json({ error: 'Please select a new available slot.' }, { status: 400 });
    }

    const updated = await rescheduleClassBooking({
      bookingId: id,
      newSlotId: body.newSlotId,
      requesterIdentifier:
        admin?.username || user?.email || user?.userId || user?.phone || user?.identifier || '',
      isAdmin: Boolean(admin),
    });

    await sendBookingConfirmationEmails(updated);
    return Response.json({ booking: updated });
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'BOOKING_NOT_FOUND') return Response.json({ error: 'Booking not found.' }, { status: 404 });
    if (code === 'FORBIDDEN') return Response.json({ error: 'Not allowed to modify this booking.' }, { status: 403 });
    if (code === 'CUTOFF_PASSED') {
      return Response.json(
        { error: 'Reschedule cutoff passed: changes must be made at least 2 hours before class start.' },
        { status: 403 }
      );
    }
    if (code === 'SLOT_FULL' || code === 'SLOT_UNAVAILABLE') {
      return Response.json({ error: 'Target slot is not available.' }, { status: 409 });
    }
    return Response.json({ error: 'Could not reschedule class.' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = getAdminSessionFromRequest(request);
    const user = getSessionUserFromRequest(request);
    if (!admin && !user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const { id } = await context.params;
    const cancelled = await cancelClassBooking({
      bookingId: id,
      requesterIdentifier:
        admin?.username || user?.email || user?.userId || user?.phone || user?.identifier || '',
      isAdmin: Boolean(admin),
    });

    return Response.json({ booking: cancelled });
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'BOOKING_NOT_FOUND') return Response.json({ error: 'Booking not found.' }, { status: 404 });
    if (code === 'FORBIDDEN') return Response.json({ error: 'Not allowed to cancel this booking.' }, { status: 403 });
    if (code === 'CUTOFF_PASSED') {
      return Response.json(
        { error: 'Cancellation cutoff passed: cancellations must be made at least 2 hours before class start.' },
        { status: 403 }
      );
    }
    return Response.json({ error: 'Could not cancel class.' }, { status: 400 });
  }
}
