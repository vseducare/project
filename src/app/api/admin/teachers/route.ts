import { NextRequest } from 'next/server';
import { listTeachers, upsertTeacher, deleteTeacher } from '@/lib/db';
import { getAdminSessionFromRequest } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const teachers = await listTeachers();
    return Response.json({ teachers });
  } catch {
    return Response.json({ error: 'Failed to load teachers.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      id?: string;
      name?: string;
      email?: string;
      phone?: string;
      subjects?: string[];
      boards?: string[];
      bio?: string;
      active?: boolean;
    };

    if (!body.name?.trim() || !body.email?.trim()) {
      return Response.json({ error: 'Teacher name and email are required.' }, { status: 400 });
    }

    const teacher = await upsertTeacher({
      id: body.id,
      name: body.name,
      email: body.email,
      phone: body.phone || '8285568840',
      subjects: body.subjects || ['Maths'],
      boards: body.boards || ['CBSE'],
      bio: body.bio,
      active: body.active ?? true,
    });

    return Response.json({ teacher }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to save teacher.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) return Response.json({ error: 'Missing teacher id.' }, { status: 400 });
    const ok = await deleteTeacher(id);
    if (!ok) return Response.json({ error: 'Teacher not found.' }, { status: 404 });
    return Response.json({ deleted: true });
  } catch {
    return Response.json({ error: 'Failed to delete teacher.' }, { status: 400 });
  }
}
