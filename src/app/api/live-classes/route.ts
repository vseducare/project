import { NextRequest } from 'next/server';
import {
  listLiveClasses,
  upsertLiveClass,
  toggleLiveClassStatus,
  deleteLiveClass,
} from '@/lib/db';
import { getAdminSessionFromRequest } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  try {
    const classParam = request.nextUrl.searchParams.get('classLevel');
    const batchParam = request.nextUrl.searchParams.get('batchNo') || undefined;
    const classLevel = classParam ? Number(classParam) : undefined;

    const classes = await listLiveClasses({
      classLevel: classLevel && !Number.isNaN(classLevel) ? classLevel : undefined,
      batchNo: batchParam,
    });
    return Response.json({ liveClasses: classes, count: classes.length });
  } catch {
    return Response.json({ error: 'Failed to load live classes.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      id?: string;
      classLevel?: number | string;
      board?: string;
      batchNo?: string;
      dayOfWeek?: string;
      subject?: string;
      topic?: string;
      startTime?: string;
      endTime?: string;
      meetLink?: string;
      isLive?: boolean;
    };

    const classLevel = Number(body.classLevel || 10);
    const meetLink = (body.meetLink || '').trim();
    if (!meetLink || !meetLink.startsWith('http')) {
      return Response.json(
        { error: 'Please enter a valid Google Meet link starting with https://' },
        { status: 400 }
      );
    }

    const saved = await upsertLiveClass({
      id: body.id,
      classLevel: Number.isNaN(classLevel) ? 10 : classLevel,
      board: body.board || 'CBSE',
      batchNo: body.batchNo || 'Batch A1',
      dayOfWeek: body.dayOfWeek || 'Today',
      subject: body.subject || 'Mathematics',
      topic: body.topic || 'Live Interactive Class',
      startTime: body.startTime || '05:30 PM',
      endTime: body.endTime || '07:00 PM',
      meetLink,
      isLive: Boolean(body.isLive),
    });

    return Response.json({ liveClass: saved }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to save Google Meet link.' }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const body = (await request.json()) as {
      id?: string;
      isLive?: boolean;
      meetLink?: string;
    };
    if (!body.id) {
      return Response.json({ error: 'Class id is required.' }, { status: 400 });
    }
    const updated = await toggleLiveClassStatus(body.id, {
      isLive: body.isLive,
      meetLink: body.meetLink,
    });
    if (!updated) {
      return Response.json({ error: 'Live class slot not found.' }, { status: 404 });
    }
    return Response.json({ liveClass: updated });
  } catch {
    return Response.json({ error: 'Failed to update live class.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  const id = request.nextUrl.searchParams.get('id');
  if (!id) {
    return Response.json({ error: 'id query parameter is required.' }, { status: 400 });
  }
  const removed = await deleteLiveClass(id);
  if (!removed) {
    return Response.json({ error: 'Live class slot not found.' }, { status: 404 });
  }
  return Response.json({ deleted: true, id });
}
