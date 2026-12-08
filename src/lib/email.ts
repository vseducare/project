import { recordEmailLog, markBookingEmailsSent, type DbClassBooking } from '@/lib/db';

async function deliverEmail(payload: {
  to: string;
  recipientRole: 'student' | 'parent' | 'admin';
  subject: string;
  html: string;
  textPreview: string;
}): Promise<boolean> {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM || 'VS Educare <onboarding@resend.dev>';

  if (resendApiKey && payload.to.includes('@')) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [payload.to],
          subject: payload.subject,
          html: payload.html,
        }),
      });
      await recordEmailLog({
        to: payload.to,
        recipientRole: payload.recipientRole,
        subject: payload.subject,
        bodyPreview: payload.textPreview,
        provider: 'resend',
        status: res.ok ? 'sent' : 'logged',
      });
      return res.ok;
    } catch {
      // Fall through to local outbox log
    }
  }

  await recordEmailLog({
    to: payload.to,
    recipientRole: payload.recipientRole,
    subject: payload.subject,
    bodyPreview: payload.textPreview,
    provider: 'outbox-log',
    status: 'logged',
  });
  return true;
}

export async function sendBookingConfirmationEmails(booking: DbClassBooking) {
  const studentSubject = `Class Confirmed: ${booking.courseTitle} (${booking.date}, ${booking.displayTime})`;
  const studentPreview = `Hi ${booking.studentName}, your ${
    booking.isFreeDemo ? 'Free Demo Class' : 'Live Class'
  } with ${booking.teacherName} is confirmed for ${booking.date} at ${booking.displayTime}. Code: ${booking.bookingCode}.`;

  const parentRecipient =
    booking.parentEmail ||
    `parent+${booking.parentPhone}@guardian.vseducare.in`;
  const parentSubject = `Parent Update: ${booking.studentName}'s Class Confirmed (${booking.date})`;
  const parentPreview = `Dear Parent (${booking.parentPhone}), ${booking.studentName} has a confirmed ${
    booking.isFreeDemo ? 'Free Demo' : 'Paid'
  } class in ${booking.courseTitle} with ${booking.teacherName} on ${booking.date} (${booking.displayTime}). Booking ID: ${booking.bookingCode}.`;

  const studentOk = await deliverEmail({
    to: booking.studentEmail,
    recipientRole: 'student',
    subject: studentSubject,
    html: `<p>${studentPreview}</p><p>Meet Link: <a href="${booking.meetLink}">${booking.meetLink}</a></p>`,
    textPreview: studentPreview,
  });

  const parentOk = await deliverEmail({
    to: parentRecipient,
    recipientRole: 'parent',
    subject: parentSubject,
    html: `<p>${parentPreview}</p>`,
    textPreview: parentPreview,
  });

  await markBookingEmailsSent(booking.id, studentOk, parentOk);
  return { studentOk, parentOk, parentRecipient };
}
