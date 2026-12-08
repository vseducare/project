import { NextRequest } from 'next/server';
import { listClassSlots, upsertClassSlot, deleteClassSlot, listTeachers } from '@/lib/db';
import { COURSE_CATALOG, findCatalogCourse } from '@/data/mockData';
import { getAdminSessionFromRequest } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const slots = await listClassSlots({ includeInactive: true });
    return Response.json({ slots, courses: COURSE_CATALOG });
  } catch {
    return Response.json({ error: 'Failed to load slots.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      id?: string;
      courseId?: string;
      teacherId?: string;
      date?: string;
      startTime?: string;
      endTime?: string;
      maxCapacity?: number;
      isFreeDemo?: boolean;
      price?: number;
      meetLink?: string;
      cutoffHours?: number;
      active?: boolean;
    };

    if (!body.date || !body.startTime || !body.endTime) {
      return Response.json({ error: 'Date, start time, and end time are required.' }, { status: 400 });
    }

    const course = findCatalogCourse(body.courseId);
    const teachers = await listTeachers();
    const teacher = teachers.find((t) => t.id === body.teacherId) || teachers[0];

    const slot = await upsertClassSlot({
      id: body.id,
      courseId: course.id,
      courseTitle: course.title,
      board: course.board,
      classLevel: course.classLevel,
      subject: course.subjects[0] || 'Maths',
      teacherId: teacher?.id || 't-1',
      teacherName: teacher?.name || 'V.S. Sir',
      date: body.date,
      startTime: body.startTime,
      endTime: body.endTime,
      maxCapacity: Number(body.maxCapacity || 1),
      isFreeDemo: Boolean(body.isFreeDemo),
      price: body.isFreeDemo ? 0 : Number(body.price || course.sessionPrice),
      meetLink: body.meetLink || 'https://meet.google.com/new',
      cutoffHours: Number(body.cutoffHours ?? 2),
      active: body.active ?? true,
    });

    return Response.json({ slot }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to save class slot.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) return Response.json({ error: 'Missing slot id.' }, { status: 400 });
    const ok = await deleteClassSlot(id);
    if (!ok) return Response.json({ error: 'Slot not found.' }, { status: 404 });
    return Response.json({ deleted: true });
  } catch {
    return Response.json({ error: 'Failed to delete slot.' }, { status: 400 });
  }
}
