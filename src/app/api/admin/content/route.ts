import { NextRequest } from 'next/server';
import { getAdminSessionFromRequest } from '@/lib/auth-server';
import {
  getHomeworkList,
  createHomework,
  deleteHomework,
  listStudyNotes,
  createStudyNote,
  deleteStudyNote,
  listAnnouncements,
  createAnnouncement,
  deleteAnnouncement,
} from '@/lib/db';

function sanitizeExternalUrl(raw?: string): string | undefined {
  const clean = (raw || '').trim();
  if (!clean) return undefined;
  if (clean.startsWith('https://') || clean.startsWith('http://') || clean.startsWith('/')) {
    return clean;
  }
  return undefined;
}

export async function GET(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const [homework, studyNotes, announcements] = await Promise.all([
      getHomeworkList(),
      listStudyNotes(),
      listAnnouncements(),
    ]);
    return Response.json({ homework, studyNotes, announcements });
  } catch {
    return Response.json({ error: 'Failed to load portal content.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      kind?: 'homework' | 'note' | 'announcement';
      title?: string;
      subject?: string;
      classLevel?: number | string;
      batchNo?: string;
      dueDate?: string;
      questionsCount?: number | string;
      pages?: string;
      format?: string;
      resourceUrl?: string;
      message?: string;
      category?: 'Notice' | 'Test Alert' | 'Schedule' | 'Resource Link';
      actionLabel?: string;
      actionUrl?: string;
    };

    const kind = body.kind;
    if (kind === 'homework') {
      const title = (body.title || '').trim();
      if (!title) {
        return Response.json({ error: 'Homework title is required.' }, { status: 400 });
      }
      const item = await createHomework({
        subject: body.subject || 'Mathematics',
        title,
        dueDate: body.dueDate || 'Tomorrow, 5:00 PM',
        questionsCount: Number(body.questionsCount || 5),
        classLevel: Number(body.classLevel || 0),
        batchNo: body.batchNo || 'All Batches',
        resourceUrl: sanitizeExternalUrl(body.resourceUrl),
      });
      return Response.json({ item }, { status: 201 });
    }

    if (kind === 'note') {
      const title = (body.title || '').trim();
      if (!title) {
        return Response.json({ error: 'Study note title is required.' }, { status: 400 });
      }
      const item = await createStudyNote({
        title,
        subject: body.subject || 'Mathematics',
        classLevel: Number(body.classLevel || 0),
        batchNo: body.batchNo || 'All Batches',
        pages: body.pages || 'PDF / Link',
        format: body.format || 'Study Material',
        resourceUrl: sanitizeExternalUrl(body.resourceUrl),
      });
      return Response.json({ item }, { status: 201 });
    }

    if (kind === 'announcement') {
      const title = (body.title || '').trim();
      const message = (body.message || '').trim();
      if (!title || !message) {
        return Response.json(
          { error: 'Announcement title and message are required.' },
          { status: 400 }
        );
      }
      const item = await createAnnouncement({
        title,
        message,
        category: body.category || 'Notice',
        classLevel: Number(body.classLevel || 0),
        batchNo: body.batchNo || 'All Batches',
        actionLabel: body.actionLabel,
        actionUrl: sanitizeExternalUrl(body.actionUrl),
      });
      return Response.json({ item }, { status: 201 });
    }

    return Response.json({ error: 'Invalid content kind.' }, { status: 400 });
  } catch {
    return Response.json({ error: 'Failed to publish portal content.' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }

  const kind = request.nextUrl.searchParams.get('kind');
  const id = request.nextUrl.searchParams.get('id');
  if (!kind || !id) {
    return Response.json({ error: 'kind and id query parameters are required.' }, { status: 400 });
  }

  let deleted = false;
  if (kind === 'homework') deleted = await deleteHomework(id);
  else if (kind === 'note') deleted = await deleteStudyNote(id);
  else if (kind === 'announcement') deleted = await deleteAnnouncement(id);

  if (!deleted) {
    return Response.json({ error: 'Item not found.' }, { status: 404 });
  }
  return Response.json({ deleted: true, kind, id });
}
