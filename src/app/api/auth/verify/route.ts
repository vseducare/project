import { NextRequest, NextResponse } from 'next/server';
import {
  verifyOtpChallenge,
  upsertUserProfile,
  findStudentByIdOrPhone,
  findProfileByIdentifier,
} from '@/lib/db';
import { createSessionToken, SESSION_COOKIE_NAME } from '@/lib/auth-server';
import type { UserSession } from '@/context/AuthContext';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      type?: 'phone' | 'email' | 'google' | 'userid';
      identifier?: string;
      otp?: string;
      role?: 'student' | 'parent';
    };

    const type = body.type || 'email';
    const rolePreference = body.role === 'parent' ? 'parent' : 'student';
    const identifier = (body.identifier || '').trim();

    if (!identifier && type !== 'google') {
      return Response.json(
        { error: 'Please provide your Email, Mobile Number, or Student User ID.' },
        { status: 400 }
      );
    }

    if (type !== 'google' && type !== 'userid') {
      if (!body.otp) {
        return Response.json(
          { error: '4-digit OTP code is required.' },
          { status: 400 }
        );
      }
      const isValid = await verifyOtpChallenge(identifier, body.otp.trim());
      if (!isValid) {
        return Response.json(
          { error: 'Invalid OTP verification code. Please try again.' },
          { status: 401 }
        );
      }
    }

    // Check existing profile and enrolled student record
    const existingProfile = identifier ? await findProfileByIdentifier(identifier) : null;
    const matchedStudent = identifier ? await findStudentByIdOrPhone(identifier) : null;

    if ((type === 'userid' || (rolePreference === 'parent' && type === 'phone')) && !matchedStudent) {
      return Response.json(
        {
          error:
            rolePreference === 'parent'
              ? 'No enrolled student linked to this mobile number. Please enter the exact Parent or Student Phone Number used during course purchase.'
              : 'No active course enrollment found for that User ID or mobile number. Try VSE-1042 or buy a course first.',
        },
        { status: 404 }
      );
    }

    let session: UserSession;
    let isFirstLogin = false;
    let needsProfileCompletion = false;

    if (existingProfile && existingProfile.profileCompleted) {
      session = {
        type,
        identifier: existingProfile.identifier,
        email: existingProfile.identifier.includes('@') ? existingProfile.identifier : undefined,
        userId: existingProfile.userId || matchedStudent?.userId,
        phone: existingProfile.phone || matchedStudent?.phone,
        parentPhone: existingProfile.parentPhone || matchedStudent?.parentPhone,
        parentEmail: existingProfile.parentEmail || matchedStudent?.parentEmail,
        batchNo: matchedStudent?.batchNo || 'Batch A1',
        invoiceNumber: matchedStudent?.invoiceNumber,
        name:
          rolePreference === 'parent'
            ? `Parent of ${existingProfile.studentName}`
            : existingProfile.name,
        role: rolePreference,
        studentName: existingProfile.studentName,
        studentClass: existingProfile.studentClass,
        studentBoard: existingProfile.studentBoard,
        enrolledSubjects: existingProfile.enrolledSubjects,
        profileCompleted: true,
      };
    } else if (matchedStudent) {
      const complete = Boolean(
        matchedStudent.studentName && matchedStudent.phone && matchedStudent.parentPhone
      );
      session = {
        type,
        identifier: matchedStudent.email || matchedStudent.userId,
        email: matchedStudent.email,
        userId: matchedStudent.userId,
        phone: matchedStudent.phone,
        parentPhone: matchedStudent.parentPhone,
        parentEmail: matchedStudent.parentEmail,
        batchNo: matchedStudent.batchNo,
        invoiceNumber: matchedStudent.invoiceNumber,
        name:
          rolePreference === 'parent'
            ? `Parent of ${matchedStudent.studentName}`
            : matchedStudent.studentName,
        role: rolePreference,
        studentName: matchedStudent.studentName,
        studentClass: matchedStudent.classLevel,
        studentBoard: matchedStudent.board,
        enrolledSubjects: matchedStudent.subjects,
        profileCompleted: complete,
      };
      needsProfileCompletion = !complete;
    } else if (type === 'google') {
      session =
        rolePreference === 'student'
          ? {
              type: 'google',
              identifier: identifier || 'aarav.sharma@gmail.com',
              email: identifier || 'aarav.sharma@gmail.com',
              userId: 'VSE-1042',
              phone: '8285568840',
              parentPhone: '9876543211',
              parentEmail: 'anita.sharma@gmail.com',
              batchNo: 'Batch A1',
              invoiceNumber: 'INV-2026-8419',
              name: 'Aarav Sharma',
              role: 'student',
              studentName: 'Aarav Sharma',
              studentClass: 10,
              studentBoard: 'CBSE',
              enrolledSubjects: ['Maths', 'Science'],
              profileCompleted: true,
            }
          : {
              type: 'google',
              identifier: identifier || 'anita.sharma@gmail.com',
              email: identifier || 'anita.sharma@gmail.com',
              userId: 'VSE-1042',
              phone: '8285568840',
              parentPhone: '9876543211',
              batchNo: 'Batch A1',
              invoiceNumber: 'INV-2026-8419',
              name: 'Mrs. Anita Sharma',
              role: 'parent',
              studentName: 'Aarav Sharma',
              studentClass: 10,
              studentBoard: 'CBSE',
              profileCompleted: true,
            };
    } else {
      // First login with new email or phone: create pending student profile and ask for missing details
      isFirstLogin = true;
      needsProfileCompletion = true;
      const cleanIdent = identifier.toLowerCase();
      session = {
        type,
        identifier: cleanIdent,
        email: cleanIdent.includes('@') ? cleanIdent : undefined,
        phone: !cleanIdent.includes('@') ? cleanIdent : undefined,
        name: existingProfile?.name || '',
        role: rolePreference,
        studentName: existingProfile?.studentName || '',
        studentClass: existingProfile?.studentClass || 10,
        studentBoard: existingProfile?.studentBoard || 'CBSE',
        enrolledSubjects: ['Maths', 'Science'],
        profileCompleted: false,
      };
    }

    await upsertUserProfile({
      identifier: session.identifier,
      type: session.type,
      userId: session.userId,
      name: session.name,
      phone: session.phone,
      parentPhone: session.parentPhone,
      parentEmail: session.parentEmail,
      role: session.role,
      studentName: session.studentName,
      studentClass: session.studentClass,
      studentBoard: session.studentBoard,
      enrolledSubjects: session.enrolledSubjects || ['Maths', 'Science'],
      profileCompleted: Boolean(session.profileCompleted),
    });

    const token = createSessionToken(session);
    const response = NextResponse.json({
      authenticated: true,
      isFirstLogin,
      needsProfileCompletion,
      user: session,
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  } catch {
    return Response.json({ error: 'Authentication failed.' }, { status: 400 });
  }
}
