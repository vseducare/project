import { NextRequest, NextResponse } from 'next/server';
import { completeStudentProfile, findProfileByIdentifier, findStudentByIdOrPhone } from '@/lib/db';
import {
  createSessionToken,
  getSessionUserFromRequest,
  SESSION_COOKIE_NAME,
} from '@/lib/auth-server';
import type { UserSession } from '@/context/AuthContext';

export async function GET(request: NextRequest) {
  const user = getSessionUserFromRequest(request);
  if (!user) {
    return Response.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const profile = await findProfileByIdentifier(user.identifier);
  const student = await findStudentByIdOrPhone(user.userId || user.phone || user.identifier);
  return Response.json({ user, profile, student });
}

export async function POST(request: NextRequest) {
  try {
    const user = getSessionUserFromRequest(request);
    if (!user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const body = (await request.json()) as {
      name?: string;
      studentPhone?: string;
      parentPhone?: string;
      parentEmail?: string;
      studentClass?: number;
      studentBoard?: string;
    };

    const name = (body.name || '').trim();
    const studentPhone = (body.studentPhone || '').replace(/\D/g, '').slice(-10);
    const parentPhone = (body.parentPhone || '').replace(/\D/g, '').slice(-10);

    if (name.length < 2) {
      return Response.json({ error: 'Please enter the student full name.' }, { status: 400 });
    }
    if (studentPhone.length < 10) {
      return Response.json({ error: 'Please enter a valid 10-digit student phone number.' }, { status: 400 });
    }
    if (parentPhone.length < 10) {
      return Response.json({ error: 'Please enter a valid 10-digit parent phone number.' }, { status: 400 });
    }

    const { profile, student } = await completeStudentProfile({
      identifier: user.identifier,
      name,
      studentPhone,
      parentPhone,
      parentEmail: body.parentEmail,
      studentClass: body.studentClass ? Number(body.studentClass) : user.studentClass,
      studentBoard: body.studentBoard || user.studentBoard,
    });

    const updatedSession: UserSession = {
      ...user,
      userId: student.userId,
      name: profile.name,
      studentName: profile.studentName,
      phone: student.phone,
      parentPhone: student.parentPhone,
      parentEmail: student.parentEmail,
      email: student.email || user.email,
      studentClass: student.classLevel,
      studentBoard: student.board,
      batchNo: student.batchNo,
      enrolledSubjects: student.subjects,
      profileCompleted: true,
    };

    const token = createSessionToken(updatedSession);
    const response = NextResponse.json({ ok: true, user: updatedSession, student });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch {
    return Response.json({ error: 'Failed to save student profile.' }, { status: 400 });
  }
}
