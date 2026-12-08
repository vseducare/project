import { NextRequest } from 'next/server';
import { listEnquiries, createEnquiry } from '@/lib/db';
import { getAdminSessionFromRequest } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  if (!getAdminSessionFromRequest(request)) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }
  try {
    const limit = Number(request.nextUrl.searchParams.get('limit') || 50);
    const enquiries = await listEnquiries();
    return Response.json({
      enquiries: enquiries.slice(0, Number.isNaN(limit) ? 50 : limit),
      count: enquiries.length,
    });
  } catch {
    return Response.json({ error: 'Failed to load enquiries.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      studentName?: string;
      phone?: string;
      email?: string;
      board?: string;
      classLevel?: number | string;
      subjects?: string[];
      mode?: 'online' | 'offline';
      message?: string;
      source?: string;
    };

    const classLevel = Number(body.classLevel || 10);
    const enquiry = await createEnquiry({
      studentName: body.studentName,
      phone: body.phone,
      email: body.email,
      board: body.board || 'CBSE',
      classLevel: Number.isNaN(classLevel) ? 10 : classLevel,
      subjects: body.subjects,
      mode: body.mode,
      message: body.message,
      source: body.source,
    });

    return Response.json({ enquiry }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to record enquiry.' }, { status: 400 });
  }
}
