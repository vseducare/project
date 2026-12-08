import { NextRequest } from 'next/server';
import { updateDoubt, deleteDoubt } from '@/lib/db';
import { getAdminSessionFromRequest } from '@/lib/auth-server';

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
      solution?: string;
      answeredBy?: string;
      status?: 'answered' | 'pending';
    };

    const updated = await updateDoubt(id, body);
    if (!updated) {
      return Response.json({ error: 'Doubt not found.' }, { status: 404 });
    }
    return Response.json({ doubt: updated });
  } catch {
    return Response.json({ error: 'Failed to update doubt.' }, { status: 400 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  const { id } = await context.params;
  const removed = await deleteDoubt(id);
  if (!removed) {
    return Response.json({ error: 'Doubt not found.' }, { status: 404 });
  }
  return Response.json({ deleted: true, id });
}
