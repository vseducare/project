import { NextRequest } from 'next/server';
import {
  listAttendance,
  recordJoinAttendance,
  recordLeaveAttendance,
} from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const phone = request.nextUrl.searchParams.get('phone') || undefined;
    const userId = request.nextUrl.searchParams.get('userId') || undefined;
    const records = await listAttendance({ phone, userId });
    return Response.json({ attendance: records, count: records.length });
  } catch {
    return Response.json({ error: 'Failed to load attendance records.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      action?: 'join' | 'leave';
      attendanceId?: string;
      studentUserId?: string;
      studentName?: string;
      studentPhone?: string;
      classLevel?: number;
      batchNo?: string;
      subject?: string;
      topic?: string;
    };

    if (body.action === 'leave') {
      const updated = await recordLeaveAttendance({
        attendanceId: body.attendanceId,
        studentUserId: body.studentUserId,
        studentPhone: body.studentPhone,
      });
      if (!updated) {
        return Response.json({ error: 'Active class session not found.' }, { status: 404 });
      }
      return Response.json({ attendance: updated });
    }

    const record = await recordJoinAttendance({
      studentUserId: body.studentUserId || 'VSE-1042',
      studentName: body.studentName || 'Student',
      studentPhone: body.studentPhone || '8285568840',
      classLevel: Number(body.classLevel || 10),
      batchNo: body.batchNo || 'Batch A1',
      subject: body.subject || 'Mathematics',
      topic: body.topic || 'Live Class',
    });

    return Response.json({ attendance: record }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to record attendance.' }, { status: 400 });
  }
}
