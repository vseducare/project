import { NextRequest } from 'next/server';
import { updateEnquiryStatus } from '@/lib/db';
import { getAdminSessionFromRequest } from '@/lib/auth-server';

const ALLOWED_STATUSES = ['new', 'contacted', 'enrolled', 'closed'] as const;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: 'new' | 'contacted' | 'enrolled' | 'closed';
    };

    if (!body.status || !ALLOWED_STATUSES.includes(body.status)) {
      return Response.json(
        { error: 'Invalid status. Must be new, contacted, enrolled, or closed.' },
        { status: 400 }
      );
    }

    const updated = await updateEnquiryStatus(id, body.status);
    if (!updated) {
      return Response.json({ error: 'Enquiry not found.' }, { status: 404 });
    }

    return Response.json({ enquiry: updated });
  } catch (err) {
    console.error('PATCH /api/enquiries/[id] error:', err);
    return Response.json({ error: 'Failed to update enquiry status.' }, { status: 400 });
  }
}
