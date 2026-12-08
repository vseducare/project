import { NextRequest } from 'next/server';
import { getAdminSessionFromRequest } from '@/lib/auth-server';
import {
  listEnquiries,
  listOrders,
  listDoubts,
  listAttendance,
  listLiveClasses,
  listEnrolledStudents,
  listClassBookings,
  listClassSlots,
  listTeachers,
  listEmailLogs,
  getHomeworkList,
  listStudyNotes,
  listAnnouncements,
} from '@/lib/db';

export async function GET(request: NextRequest) {
  const admin = getAdminSessionFromRequest(request);
  if (!admin) {
    return Response.json({ error: 'Owner admin authentication required.' }, { status: 401 });
  }

  try {
    const [
      orders,
      enquiries,
      doubts,
      allAttendance,
      liveClasses,
      enrolledStudents,
      allBookings,
      slots,
      teachers,
      emailLogs,
      homework,
      studyNotes,
      announcements,
    ] = await Promise.all([
      listOrders(),
      listEnquiries(),
      listDoubts(),
      listAttendance(),
      listLiveClasses(),
      listEnrolledStudents(),
      listClassBookings(),
      listClassSlots({ includeInactive: true }),
      listTeachers(),
      listEmailLogs(),
      getHomeworkList(),
      listStudyNotes(),
      listAnnouncements(),
    ]);

    const adminRoster = enrolledStudents.map((s) => ({
      userId: s.userId,
      name: s.studentName,
      phone: s.phone,
      parentPhone: s.parentPhone || 'Not provided',
      email: s.email || '',
      class: `Class ${s.classLevel} ${s.board} (${s.batchNo})`,
      attendance: '96%',
      fee:
        s.unlockedCourses && s.unlockedCourses.length > 0
          ? 'Unlocked (Paid)'
          : s.invoiceNumber
          ? 'Paid'
          : 'Pending',
      score: '88%',
    }));

    return Response.json({
      admin,
      allAttendance,
      liveClasses,
      adminRoster,
      allBookings,
      slots,
      teachers,
      emailLogs: emailLogs.slice(0, 30),
      recentOrders: orders.slice(0, 30),
      recentEnquiries: enquiries.slice(0, 30),
      doubts,
      homework,
      studyNotes,
      announcements,
    });
  } catch {
    return Response.json({ error: 'Failed to load admin dashboard.' }, { status: 500 });
  }
}
