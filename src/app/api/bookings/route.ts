import { NextRequest } from 'next/server';
import {
  listClassBookings,
  createClassBooking,
  listEmailLogs,
  isWithinBookingCutoff,
  findProfileByIdentifier,
} from '@/lib/db';
import { getSessionUserFromRequest, getAdminSessionFromRequest } from '@/lib/auth-server';
import { sendBookingConfirmationEmails } from '@/lib/email';

export async function GET(request: NextRequest) {
  try {
    const admin = getAdminSessionFromRequest(request);
    const user = getSessionUserFromRequest(request);
    if (!admin && !user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const scopeAll = request.nextUrl.searchParams.get('scope') === 'all';
    const bookings = await listClassBookings(
      admin && scopeAll
        ? undefined
        : {
            studentEmail: user?.email || user?.identifier,
            studentPhone: user?.phone,
            studentUserId: user?.userId,
          }
    );

    const enriched = bookings.map((b) => ({
      ...b,
      canModify: b.status !== 'cancelled' && !isWithinBookingCutoff(b.date, b.startTime, b.cutoffHours),
    }));

    const emailLogs = await listEmailLogs();
    return Response.json({ bookings: enriched, emailLogs });
  } catch {
    return Response.json({ error: 'Failed to load class bookings.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getSessionUserFromRequest(request);
    if (!user) {
      return Response.json(
        { error: 'Please sign in with OTP before booking a class.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      slotId?: string;
      studentName?: string;
      studentPhone?: string;
      parentPhone?: string;
      parentEmail?: string;
    };

    if (!body.slotId) {
      return Response.json({ error: 'Please select an available time slot.' }, { status: 400 });
    }

    const profile = await findProfileByIdentifier(user.identifier);
    const studentName = (body.studentName || user.studentName || profile?.studentName || user.name || '').trim();
    const studentPhone = (body.studentPhone || user.phone || profile?.phone || '')
      .replace(/\D/g, '')
      .slice(-10);
    const parentPhone = (body.parentPhone || user.parentPhone || profile?.parentPhone || '')
      .replace(/\D/g, '')
      .slice(-10);
    const studentEmail = (user.email || (user.identifier.includes('@') ? user.identifier : `${studentPhone || 'student'}@student.vseducare.in`)).trim();
    const parentEmail = body.parentEmail || user.parentEmail || profile?.parentEmail;

    if (studentName.length < 2 || studentPhone.length < 10 || parentPhone.length < 10) {
      return Response.json(
        {
          error: 'Please complete your student name, student phone, and parent phone before booking.',
          needsProfileCompletion: true,
        },
        { status: 400 }
      );
    }

    const { booking, order } = await createClassBooking({
      slotId: body.slotId,
      studentUserId: user.userId || `VSE-${studentPhone.slice(-4)}`,
      studentName,
      studentEmail,
      studentPhone,
      parentPhone,
      parentEmail,
    });

    if (booking.status === 'confirmed') {
      const emailRes = await sendBookingConfirmationEmails(booking);
      booking.emailSentToStudent = emailRes.studentOk;
      booking.emailSentToParent = emailRes.parentOk;
    }

    return Response.json(
      {
        booking,
        order,
        requiresPayment: booking.status === 'pending_payment',
      },
      { status: 201 }
    );
  } catch (err) {
    const code = err instanceof Error ? err.message : '';
    if (code === 'ALREADY_BOOKED') {
      return Response.json(
        { error: 'Double booking prevented: you already have an active booking for this slot.' },
        { status: 409 }
      );
    }
    if (code === 'SLOT_FULL') {
      return Response.json(
        { error: 'This time slot is now full. Please pick another available slot.' },
        { status: 409 }
      );
    }
    if (code === 'SLOT_UNAVAILABLE') {
      return Response.json({ error: 'Selected slot is no longer available.' }, { status: 404 });
    }
    return Response.json({ error: 'Failed to create class booking.' }, { status: 400 });
  }
}
