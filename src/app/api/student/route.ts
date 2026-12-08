import { NextRequest } from 'next/server';
import {
  getHomeworkList,
  listDoubts,
  submitHomework,
  listLiveClasses,
  listAttendance,
  listOrders,
  listClassBookings,
  listClassSlots,
  findStudentByIdOrPhone,
  isWithinBookingCutoff,
  listStudyNotes,
  listAnnouncements,
} from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const studentName = request.nextUrl.searchParams.get('studentName') || '';
    const classParam = request.nextUrl.searchParams.get('classLevel');
    const batchNo = request.nextUrl.searchParams.get('batchNo') || undefined;
    const userId = request.nextUrl.searchParams.get('userId') || undefined;
    const phone = request.nextUrl.searchParams.get('phone') || undefined;
    const email = request.nextUrl.searchParams.get('email') || undefined;

    const classLevel = classParam ? Number(classParam) : undefined;
    const cleanClass = classLevel && !Number.isNaN(classLevel) ? classLevel : undefined;

    const [
      homework,
      allDoubts,
      liveClasses,
      attendance,
      orders,
      bookings,
      availableSlots,
      studentProfile,
      studyNotes,
      announcements,
    ] = await Promise.all([
      getHomeworkList({ classLevel: cleanClass, batchNo }),
      listDoubts(),
      listLiveClasses({
        classLevel: cleanClass,
        batchNo,
      }),
      listAttendance({ phone, userId }),
      listOrders(),
      listClassBookings({ studentEmail: email, studentPhone: phone, studentUserId: userId }),
      listClassSlots({ onlyAvailable: true }),
      findStudentByIdOrPhone(userId || phone || email || ''),
      listStudyNotes({ classLevel: cleanClass, batchNo }),
      listAnnouncements({ classLevel: cleanClass, batchNo }),
    ]);

    const doubts = studentName
      ? allDoubts.filter(
          (d) =>
            d.studentName.toLowerCase().includes(studentName.toLowerCase()) ||
            d.classLevel === classLevel
        )
      : allDoubts.slice(0, 6);

    const invoices = orders.filter((o) => {
      if (userId && o.studentUserId === userId) return true;
      if (phone && o.customerPhone.slice(-10) === phone.slice(-10)) return true;
      return false;
    });

    const bookedClasses = bookings.map((b) => ({
      ...b,
      canModify:
        b.status !== 'cancelled' && !isWithinBookingCutoff(b.date, b.startTime, b.cutoffHours),
    }));

    const timetable =
      liveClasses.length > 0
        ? liveClasses.map((lc) => ({
            id: lc.id,
            day: lc.dayOfWeek,
            subject: lc.subject,
            topic: lc.topic,
            time: `${lc.startTime} - ${lc.endTime}`,
            status: lc.isLive ? 'LIVE NOW' : 'Scheduled',
            meetLink: lc.meetLink,
            batchNo: lc.batchNo,
            isLive: lc.isLive,
          }))
        : [
            {
              day: 'Monday',
              subject: 'Mathematics',
              topic: 'Trigonometry',
              time: '5:30 - 7:00 PM',
              status: 'Completed',
            },
            {
              day: 'Tuesday',
              subject: 'Science (Physics)',
              topic: 'Light Refraction',
              time: '5:30 - 7:00 PM',
              status: 'Completed',
            },
          ];

    return Response.json({
      homework,
      studyNotes,
      announcements,
      doubts,
      liveClasses,
      attendance,
      invoices,
      bookedClasses,
      availableSlots,
      unlockedCourses: studentProfile?.unlockedCourses || [],
      timetable,
    });
  } catch {
    return Response.json({ error: 'Failed to load student data.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { homeworkId?: string };
    if (!body.homeworkId) {
      return Response.json({ error: 'homeworkId is required.' }, { status: 400 });
    }
    const updated = await submitHomework(body.homeworkId);
    if (!updated) {
      return Response.json({ error: 'Homework assignment not found.' }, { status: 404 });
    }
    return Response.json({ homework: updated });
  } catch {
    return Response.json({ error: 'Failed to submit homework.' }, { status: 400 });
  }
}
