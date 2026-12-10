'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/siteConfig';
import { openPrintableInvoice } from '@/lib/invoice';
import {
  Video,
  BookOpen,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  HelpCircle,
  LogOut,
  MessageCircle,
  Upload,
  KeyRound,
  ArrowRight,
  Radio,
  Receipt,
  LogIn,
  Bell,
  ExternalLink,
} from 'lucide-react';

interface HomeworkRow {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  status: string;
  questionsCount: number;
  resourceUrl?: string;
}

interface StudyNoteRow {
  id: string;
  title: string;
  subject: string;
  classLevel: number;
  batchNo: string;
  pages: string;
  format: string;
  resourceUrl?: string;
}

interface AnnouncementRow {
  id: string;
  title: string;
  message: string;
  category: string;
  classLevel: number;
  batchNo: string;
  actionLabel?: string;
  actionUrl?: string;
  createdAt: string;
}

interface StudentDoubtRow {
  id: string;
  subject: string;
  topic: string;
  question: string;
  status: string;
  solution?: string;
  answeredBy?: string;
}

interface LiveClassSlot {
  id: string;
  classLevel: number;
  board: string;
  batchNo: string;
  dayOfWeek: string;
  subject: string;
  topic: string;
  startTime: string;
  endTime: string;
  meetLink: string;
  isLive: boolean;
}

interface AttendanceLog {
  id: string;
  studentUserId: string;
  studentName: string;
  subject: string;
  topic: string;
  batchNo: string;
  date: string;
  joinedTimeDisplay: string;
  leftTimeDisplay?: string;
  durationMinutes?: number;
  status: 'Present' | 'In Class' | 'Absent';
}

interface InvoiceRow {
  id: string;
  orderReference: string;
  invoiceNumber?: string;
  studentUserId?: string;
  batchNo?: string;
  customerName: string;
  customerPhone: string;
  title: string;
  totalAmount: number;
  utr: string;
  paymentStatus?: string;
  webhookVerified?: boolean;
  createdAt: string;
}

interface BookedClassRow {
  id: string;
  bookingCode: string;
  slotId: string;
  courseId: string;
  courseTitle: string;
  teacherName: string;
  date: string;
  displayTime: string;
  isFreeDemo: boolean;
  price: number;
  status: 'pending_payment' | 'confirmed' | 'cancelled';
  meetLink: string;
  cutoffHours: number;
  canModify: boolean;
  emailSentToStudent?: boolean;
  emailSentToParent?: boolean;
}

interface AvailableSlotOption {
  id: string;
  courseId: string;
  courseTitle: string;
  teacherName: string;
  date: string;
  displayTime: string;
  remainingSeats: number;
}

export default function StudentPortalPage() {
  const { user, isAuthenticated, isAuthLoading, logout, openLoginModal, loginWithUserId, loginWithGoogle } =
    useAuth();

  const [activeTab, setActiveTab] = useState<
    'overview' | 'bookings' | 'attendance' | 'homework' | 'doubts' | 'notes' | 'invoices'
  >('overview');

  const [homeworkList, setHomeworkList] = useState<HomeworkRow[]>([]);
  const [studyNotesList, setStudyNotesList] = useState<StudyNoteRow[]>([]);
  const [announcementsList, setAnnouncementsList] = useState<AnnouncementRow[]>([]);
  const [studentDoubts, setStudentDoubts] = useState<StudentDoubtRow[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClassSlot[]>([]);
  const [attendanceLogs, setAttendanceLogs] = useState<AttendanceLog[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [bookedClasses, setBookedClasses] = useState<BookedClassRow[]>([]);
  const [availableSlots, setAvailableSlots] = useState<AvailableSlotOption[]>([]);
  const [unlockedCourses, setUnlockedCourses] = useState<string[]>([]);
  const [rescheduleTargetId, setRescheduleTargetId] = useState<string | null>(null);
  const [rescheduleSlotId, setRescheduleSlotId] = useState<string>('');
  const [bookingActionMsg, setBookingActionMsg] = useState('');
  const [bookingActionErr, setBookingActionErr] = useState('');
  const [submittingHwId, setSubmittingHwId] = useState<string | null>(null);
  const [activeAttendanceId, setActiveAttendanceId] = useState<string | null>(null);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Quick login form state when not signed in
  const [quickId, setQuickId] = useState('');
  const [quickError, setQuickError] = useState('');
  const [quickLoading, setQuickLoading] = useState(false);

  const student = {
    userId: user?.userId || '',
    name: user?.studentName || user?.name || 'Student',
    phone: user?.phone || '',
    classLevel: user?.studentClass || 10,
    board: user?.studentBoard || 'CBSE',
    batchNo: user?.batchNo || 'Batch A1',
    subjects: user?.enrolledSubjects || ['Maths', 'Science'],
  };

  const loadStudentData = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        studentName: student.name,
        classLevel: String(student.classLevel),
        batchNo: student.batchNo,
        userId: student.userId,
        phone: student.phone,
        email: user?.email || user?.identifier || '',
      });
      const res = await fetch(`/api/student?${params.toString()}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = (await res.json()) as {
        homework?: HomeworkRow[];
        studyNotes?: StudyNoteRow[];
        announcements?: AnnouncementRow[];
        doubts?: StudentDoubtRow[];
        liveClasses?: LiveClassSlot[];
        attendance?: AttendanceLog[];
        invoices?: InvoiceRow[];
        bookedClasses?: BookedClassRow[];
        availableSlots?: AvailableSlotOption[];
        unlockedCourses?: string[];
      };
      if (data.homework) setHomeworkList(data.homework);
      if (Array.isArray(data.studyNotes)) setStudyNotesList(data.studyNotes);
      if (Array.isArray(data.announcements)) setAnnouncementsList(data.announcements);
      if (data.doubts) setStudentDoubts(data.doubts);
      if (data.liveClasses) setLiveClasses(data.liveClasses);
      if (data.attendance) {
        setAttendanceLogs(data.attendance);
        const openSession = data.attendance.find((a) => a.status === 'In Class');
        if (openSession) setActiveAttendanceId(openSession.id);
      }
      if (data.invoices) setInvoices(data.invoices);
      if (data.bookedClasses) setBookedClasses(data.bookedClasses);
      if (data.availableSlots) setAvailableSlots(data.availableSlots);
      if (data.unlockedCourses) setUnlockedCourses(data.unlockedCourses);
    } catch {
      // Ignore network hiccup
    } finally {
      setDataLoaded(true);
    }
  }, [student.name, student.classLevel, student.batchNo, student.userId, student.phone, user?.email, user?.identifier]);

  useEffect(() => {
    if (isAuthenticated) {
      loadStudentData();
    }
  }, [isAuthenticated, loadStudentData]);

  const handleCancelBooking = async (bookingId: string) => {
    setBookingActionErr('');
    setBookingActionMsg('');
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setBookingActionErr(data.error || 'Could not cancel booking.');
        return;
      }
      setBookingActionMsg('Class cancelled cleanly. Slot seat has been released.');
      await loadStudentData();
    } catch {
      setBookingActionErr('Network error cancelling booking.');
    }
  };

  const handleRescheduleBooking = async (bookingId: string) => {
    if (!rescheduleSlotId) return;
    setBookingActionErr('');
    setBookingActionMsg('');
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newSlotId: rescheduleSlotId }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setBookingActionErr(data.error || 'Could not reschedule booking.');
        return;
      }
      setRescheduleTargetId(null);
      setRescheduleSlotId('');
      setBookingActionMsg('Class rescheduled! Updated confirmation emailed to student & parent.');
      await loadStudentData();
    } catch {
      setBookingActionErr('Network error rescheduling booking.');
    }
  };

  const handleQuickLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setQuickError('');
    setQuickLoading(true);
    const res = await loginWithUserId(quickId, 'student');
    setQuickLoading(false);
    if (!res.ok) {
      setQuickError(res.error || 'Could not find enrollment for this User ID or mobile number.');
    }
  };

  const handleJoinClass = async (cls: LiveClassSlot) => {
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'join',
          studentUserId: student.userId,
          studentName: student.name,
          studentPhone: student.phone,
          classLevel: student.classLevel,
          batchNo: cls.batchNo || student.batchNo,
          subject: cls.subject,
          topic: cls.topic,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { attendance?: AttendanceLog };
        if (data.attendance) {
          setActiveAttendanceId(data.attendance.id);
          setAttendanceLogs((prev) => [data.attendance!, ...prev]);
        }
      }
    } catch {
      // Proceed to open Meet link even if logging fails
    }
    window.open(cls.meetLink || SITE_CONFIG.liveMeetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleLeaveClass = async () => {
    if (!activeAttendanceId) return;
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'leave',
          attendanceId: activeAttendanceId,
          studentUserId: student.userId,
          studentPhone: student.phone,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { attendance?: AttendanceLog };
        if (data.attendance) {
          setAttendanceLogs((prev) =>
            prev.map((a) => (a.id === data.attendance!.id ? data.attendance! : a))
          );
        }
        setActiveAttendanceId(null);
      }
    } catch {
      setActiveAttendanceId(null);
    }
  };

  const handleSubmitHomework = async (hw: HomeworkRow) => {
    setSubmittingHwId(hw.id);
    try {
      const res = await fetch('/api/student', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homeworkId: hw.id }),
      });
      if (res.ok) {
        setHomeworkList((prev) =>
          prev.map((item) => (item.id === hw.id ? { ...item, status: 'Submitted' } : item))
        );
      }
    } finally {
      setSubmittingHwId(null);
    }
  };

  const liveNowClass = liveClasses.find((c) => c.isLive) || liveClasses[0];
  const activeSessionRecord = attendanceLogs.find((a) => a.id === activeAttendanceId);
  const hasUnlockedCourse =
    unlockedCourses.length > 0 ||
    invoices.some((inv) => inv.webhookVerified || inv.paymentStatus === 'completed');

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
        onSelectBatchQuick={(batchInfo) => {
          const params = new URLSearchParams({
            board: batchInfo.board,
            class: String(batchInfo.classLevel),
            subjects: batchInfo.subjects.join(','),
          });
          window.location.href = `/courses?${params.toString()}`;
        }}
      />

      <section className="flex-1 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full space-y-8">
        {isAuthLoading && !isAuthenticated ? (
          <div className="bg-white rounded-3xl p-12 border border-[#E8E0D2] shadow-sm text-center max-w-xl mx-auto my-8">
            <p className="text-xs font-bold text-[#7D6456]">Loading Student Portal...</p>
          </div>
        ) : !isAuthenticated ? (
          /* Student Portal Access Card */
          <div className="bg-gradient-to-br from-[#FFF9F0] to-[#FDF2E3] rounded-3xl p-6 sm:p-10 border border-[#F2DECD] shadow-xl max-w-4xl mx-auto my-6 grid md:grid-cols-2 gap-8 items-center">
            <div className="flex flex-col items-center text-center space-y-4 p-4">
              <div className="w-24 h-24 rounded-3xl bg-white border border-[#F2DECD] shadow-md flex items-center justify-center text-[#C8521A]">
                <GraduationCap className="w-12 h-12" />
              </div>
              <div className="space-y-1">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-white px-3 py-1 rounded-full border border-[#F2DECD]">
                  Focus • Learn • Excel
                </span>
                <p className="text-sm font-medium text-[#6E5648] pt-2 max-w-xs">
                  Access live Google Meet classes, chapter-wise notes, homework, and doubt desk.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div className="flex items-center gap-2.5 justify-center md:justify-start">
                <img src="/images/logo.jpg" alt="VS Educare" className="w-10 h-10 rounded-xl object-contain bg-white border border-[#EADBC8] p-0.5" />
                <div>
                  <span className="text-lg font-extrabold text-[#1E293B] tracking-tight block leading-none">
                    VSEDUCARE
                  </span>
                  <span className="text-[10px] font-semibold text-[#7D6456] tracking-wider">
                    — Learn Everywhere —
                  </span>
                </div>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-center md:text-left">
                  <span className="text-[#1E293B]">Student </span>
                  <span className="text-[#C8521A]">Portal</span>
                </h1>
              </div>

              <div className="space-y-3">
                <a
                  href="/login?next=%2Fstudent-portal"
                  className="w-full py-3.5 px-5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm rounded-full shadow-lg shadow-[#C8521A]/25 transition flex items-center justify-between"
                >
                  <span>Sign In with Email</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={async () => {
                    await supabase.auth.signInWithOAuth({
                      provider: 'google',
                      options: { redirectTo: `${window.location.origin}/student-portal` },
                    });
                  }}
                  className="w-full py-3.5 px-5 bg-white hover:bg-[#FAF7F2] border border-[#E4D7C4] text-[#1E293B] font-bold text-sm rounded-full shadow-sm transition flex items-center justify-between cursor-pointer"
                >
                  <span>Continue with Google</span>
                  <ArrowRight className="w-4 h-4 text-[#7D6456]" />
                </button>
              </div>
            </div>

            <div className="relative flex items-center justify-center py-1">
              <div className="border-t border-[#E8E0D2] w-full"></div>
              <span className="bg-white px-3 text-[11px] uppercase tracking-wider font-semibold text-[#7D6456] absolute">
                or already enrolled?
              </span>
            </div>

            <form onSubmit={handleQuickLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                  Student User ID or Registered Mobile Number
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. VSE-1042 or 8285568840"
                  value={quickId}
                  onChange={(e) => setQuickId(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                />
              </div>

              {quickError && (
                <p className="text-xs text-red-600 font-medium">{quickError}</p>
              )}

              <button
                type="submit"
                disabled={quickLoading}
                className="w-full py-3 bg-[#2D1C12] hover:bg-[#432B1D] text-white font-bold text-xs sm:text-sm rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{quickLoading ? 'Opening Portal...' : 'Access Enrolled Portal'}</span>
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F2ECE1] text-xs">
              <button
                type="button"
                onClick={() => setQuickId('VSE-1042')}
                className="font-bold text-[#C8521A] hover:underline cursor-pointer"
              >
                ⚡ Try Demo ID (VSE-1042)
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => loginWithGoogle('student')}
                  className="font-bold text-[#2D1C12] hover:text-[#C8521A] cursor-pointer"
                >
                  Continue with Google
                </button>
                <span className="text-[#D5C2B4]">•</span>
                <button
                  type="button"
                  onClick={() => openLoginModal('student')}
                  className="font-bold text-[#1F6E4A] hover:underline cursor-pointer"
                >
                  OTP Sign In
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Authenticated Student Dashboard */
          <>
            {/* Banner with Student Header */}
            <div className="bg-[#2D1C12] text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 w-96 h-96 bg-[#C8521A]/20 rounded-full blur-3xl pointer-events-none"></div>

              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-[#C8521A] text-white flex items-center justify-center font-serif font-black text-2xl shadow-md border-2 border-[#E8D4B4]/20">
                    {student.name.charAt(0)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#C8521A] text-white">
                        {student.batchNo}
                      </span>
                      <span className="text-xs font-mono text-[#E8D4B4]">
                        ID: {student.userId}
                      </span>
                      <span className="text-xs text-[#D5C3AA]">• {student.phone}</span>
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-serif-heading text-[#FFFFFF] mt-1">
                      {student.name}
                    </h1>
                    <p className="text-xs text-stone-300 mt-0.5">
                      Class {student.classLevel} • {student.board} Board • {student.subjects.join(' & ')}
                    </p>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex flex-wrap items-center gap-3">
                  {dataLoaded && !hasUnlockedCourse ? (
                    <a
                      href="/courses"
                      className="px-5 py-3 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
                    >
                      <span>Choose &amp; Buy Course</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  ) : liveNowClass ? (
                    <button
                      type="button"
                      onClick={() => handleJoinClass(liveNowClass)}
                      className="px-5 py-3 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
                    >
                      <Video className="w-4 h-4" />
                      <span>
                        {liveNowClass.isLive ? 'Join Live Class Now' : 'Join Batch Google Meet'}
                      </span>
                    </button>
                  ) : (
                    <a
                      href={SITE_CONFIG.liveMeetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-2"
                    >
                      <Video className="w-4 h-4" />
                      <span>Open Google Meet</span>
                    </a>
                  )}

                  <a
                    href={buildWhatsAppUrl(
                      `Hi V.S. Sir! This is ${student.name} (ID: ${student.userId}, Class ${student.classLevel} ${student.batchNo}). I have a question.`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-3 rounded-xl bg-[#1F6E4A] hover:bg-[#18573B] border border-[#32825D]/40 text-white font-bold text-xs sm:text-sm transition flex items-center gap-2 cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Sir</span>
                  </a>

                  <button
                    onClick={logout}
                    className="p-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-[#F7F3EB] hover:text-white transition cursor-pointer"
                    title="Sign Out"
                    aria-label="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Active Session Bar when Student has clicked Join Class */}
              {activeSessionRecord && (
                <div className="relative z-10 mt-5 bg-[#1C4733] border border-[#9EDBB8]/30 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="relative flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#9EDBB8] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#9EDBB8]"></span>
                    </span>
                    <span className="text-[#EAF4EE]">
                      <strong>Attendance Active:</strong> You joined{' '}
                      <strong>{activeSessionRecord.subject}</strong> at{' '}
                      <strong>{activeSessionRecord.joinedTimeDisplay}</strong>.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLeaveClass}
                    className="px-4 py-2 rounded-xl bg-white text-[#18573B] hover:bg-[#EAF4EE] font-bold text-xs transition cursor-pointer shrink-0"
                  >
                    Leave Class &amp; Log Exit Time
                  </button>
                </div>
              )}

              {/* Quick Metrics Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/12">
                <div>
                  <span className="text-[11px] text-[#D5C3AA] block">Classes Logged</span>
                  <span className="text-base sm:text-lg font-bold text-[#9EDBB8]">
                    {attendanceLogs.length} Sessions
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#D5C3AA] block">Student ID</span>
                  <span className="text-base sm:text-lg font-bold text-[#F4C983] font-mono">
                    {student.userId}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#D5C3AA] block">Active Batch</span>
                  <span className="text-sm sm:text-base font-bold text-[#F7F3EB] whitespace-nowrap">
                    Class {student.classLevel} · {student.batchNo}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-[#D5C3AA] block">Doubts Solved</span>
                  <span className="text-base sm:text-lg font-bold text-[#FCEFDF]">
                    {studentDoubts.length} Doubts
                  </span>
                </div>
              </div>
            </div>

            {/* Step 2 Gate Banner if student signed in via Email OTP but has NOT purchased a course yet */}
            {dataLoaded && !hasUnlockedCourse && (
              <div className="bg-[#FCEFDF] border-2 border-[#C8521A]/40 rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
                <div className="space-y-1.5">
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#C8521A] text-white">
                    Step 2 Required: Course Not Purchased Yet
                  </span>
                  <h2 className="text-xl font-serif-heading text-[#2D1C12]">
                    Choose &amp; Buy Your Course to Unlock Full Student Portal
                  </h2>
                  <p className="text-xs sm:text-sm text-[#5A3F31]">
                    Your email login is verified! Pick your class and board course to unlock Live Batch Google Meet classes, Homework &amp; PDF Notes—or book a Free Demo class first.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 shrink-0">
                  <a
                    href="/courses"
                    className="px-5 py-3 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm shadow-md transition flex items-center gap-1.5"
                  >
                    <span>Choose &amp; Buy Course</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="/book-class"
                    className="px-4 py-3 rounded-xl bg-white hover:bg-[#FAF7F2] border border-[#E4D7C4] text-[#2D1C12] font-bold text-xs sm:text-sm transition"
                  >
                    Book Free Demo
                  </a>
                </div>
              </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex border-b border-[#E8E0D2] overflow-x-auto gap-2">
              {[
                { id: 'overview', label: 'Live Classes & Meet Links', icon: Video },
                { id: 'bookings', label: `Booked Classes (${bookedClasses.length})`, icon: Calendar },
                { id: 'attendance', label: 'My Attendance Log', icon: Clock },
                { id: 'homework', label: 'Homework & Tasks', icon: FileText },
                { id: 'doubts', label: 'My Doubts & Solutions', icon: HelpCircle },
                { id: 'notes', label: 'Enrolled PDF Notes', icon: BookOpen },
                { id: 'invoices', label: 'Fee Invoices', icon: Receipt },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`py-3 px-4 border-b-2 font-bold text-xs sm:text-sm whitespace-nowrap transition flex items-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'border-[#C8521A] text-[#C8521A] bg-[#FCEFDF]/40 rounded-t-xl'
                        : 'border-transparent text-[#7D6456] hover:text-[#2D1C12]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab: Booked 1-on-1 & Demo Classes (Reschedule / Cancel before cutoff) */}
            {activeTab === 'bookings' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                      My Booked Classes &amp; Free Demos
                    </h3>
                    <p className="text-xs text-[#7D6456] mt-1">
                      Reschedule or cancel classes at least 2 hours before class start time.
                      {unlockedCourses.length > 0 && (
                        <> • Unlocked Courses: <strong>{unlockedCourses.join(', ')}</strong></>
                      )}
                    </p>
                  </div>
                  <a
                    href="/book-class"
                    className="px-4 py-2.5 bg-[#C8521A] hover:bg-[#B44613] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 shrink-0"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book a New Class</span>
                  </a>
                </div>

                {bookingActionMsg && (
                  <div className="p-3 rounded-xl bg-[#EAF4EE] border border-[#C6E0D1] text-[#18573B] text-xs font-bold">
                    ✓ {bookingActionMsg}
                  </div>
                )}
                {bookingActionErr && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                    {bookingActionErr}
                  </div>
                )}

                {bookedClasses.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] text-center space-y-2">
                    <p className="text-xs font-bold text-[#2D1C12]">No scheduled class bookings yet.</p>
                    <a href="/book-class" className="text-xs font-bold text-[#C8521A] hover:underline inline-block">
                      Book a Free Demo or Live Session →
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {bookedClasses.map((b) => (
                      <div
                        key={b.id}
                        className="p-4 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] space-y-3"
                      >
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-[#C8521A]">
                                {b.bookingCode}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                  b.status === 'confirmed'
                                    ? 'bg-[#EAF4EE] text-[#18573B]'
                                    : b.status === 'cancelled'
                                    ? 'bg-stone-200 text-stone-600'
                                    : 'bg-[#FDF3E3] text-[#B87314]'
                                }`}
                              >
                                {b.status.replace('_', ' ')}
                              </span>
                              {b.isFreeDemo ? (
                                <span className="text-[10px] font-bold text-[#18573B]">
                                  Free Demo
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-[#5A3F31]">
                                  ₹{b.price}
                                </span>
                              )}
                            </div>
                            <h4 className="font-bold text-sm text-[#2D1C12]">{b.courseTitle}</h4>
                            <p className="text-xs text-[#7D6456]">
                              {b.date} • {b.displayTime} • Mentor: <strong>{b.teacherName}</strong>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {b.status === 'confirmed' && (
                              <a
                                href={b.meetLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-2 rounded-xl bg-[#1F6E4A] hover:bg-[#18573B] text-white text-xs font-bold"
                              >
                                Join Meet
                              </a>
                            )}

                            {b.canModify ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setRescheduleTargetId(b.id);
                                    const alt = availableSlots.find((s) => s.id !== b.slotId);
                                    setRescheduleSlotId(alt?.id || '');
                                  }}
                                  className="px-3 py-2 rounded-xl bg-white hover:bg-[#FCEFDF] border border-[#E4D7C4] text-[#2D1C12] text-xs font-bold cursor-pointer"
                                >
                                  Reschedule
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCancelBooking(b.id)}
                                  className="px-3 py-2 rounded-xl bg-white hover:bg-red-50 border border-red-200 text-red-700 text-xs font-bold cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </>
                            ) : b.status !== 'cancelled' ? (
                              <span className="text-[11px] text-[#7D6456] italic">
                                Cutoff (&lt;{b.cutoffHours}h) locked
                              </span>
                            ) : null}
                          </div>
                        </div>

                        {rescheduleTargetId === b.id && (
                          <div className="pt-3 border-t border-[#E8E0D2] flex flex-col sm:flex-row gap-2 items-center">
                            <select
                              value={rescheduleSlotId}
                              onChange={(e) => setRescheduleSlotId(e.target.value)}
                              className="flex-1 bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 text-xs font-semibold text-[#2D1C12]"
                            >
                              {availableSlots
                                .filter((s) => s.id !== b.slotId)
                                .map((s) => (
                                  <option key={s.id} value={s.id}>
                                    {s.date} • {s.displayTime} ({s.teacherName} • {s.courseTitle})
                                  </option>
                                ))}
                            </select>
                            <button
                              type="button"
                              onClick={() => handleRescheduleBooking(b.id)}
                              disabled={!rescheduleSlotId}
                              className="px-4 py-2 bg-[#C8521A] text-white text-xs font-bold rounded-xl cursor-pointer"
                            >
                              Confirm Reschedule
                            </button>
                            <button
                              type="button"
                              onClick={() => setRescheduleTargetId(null)}
                              className="px-3 py-2 bg-white border border-[#E8E0D2] text-xs font-bold rounded-xl cursor-pointer"
                            >
                              Close
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab 1: Live Classes & Google Meet Links */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {dataLoaded && !hasUnlockedCourse ? (
                  <div className="bg-white rounded-3xl p-8 border border-[#E8E0D2] text-center space-y-4">
                    <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                      Live Batch Classes Locked Until Course Purchase
                    </h3>
                    <p className="text-xs sm:text-sm text-[#7D6456] max-w-lg mx-auto">
                      Your account is signed in, but no monthly batch course has been unlocked yet. Buy your course to unlock daily batch Google Meet links, PDF notes, and homework—or switch to <strong>Booked Classes</strong> for any Free Demo you booked.
                    </p>
                    <a
                      href="/courses"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition"
                    >
                      <span>Choose Your Course</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                ) : (
                  <>
                {/* Featured Live Meeting Card */}
                {liveNowClass ? (
                  <div
                    className={`rounded-3xl p-6 sm:p-8 border shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6 ${
                      liveNowClass.isLive
                        ? 'bg-[#F5FAF7] border-[#1F6E4A]/40'
                        : 'bg-white border-[#E8E0D2]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {liveNowClass.isLive ? (
                          <>
                            <span className="relative flex h-2.5 w-2.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1F6E4A] opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#1F6E4A]"></span>
                            </span>
                            <span className="text-xs font-black text-[#18573B] uppercase tracking-wider flex items-center gap-1">
                              <Radio className="w-3.5 h-3.5" />
                              MEETING IS LIVE NOW • {liveNowClass.batchNo}
                            </span>
                          </>
                        ) : (
                          <span className="text-xs font-bold text-[#C8521A] uppercase tracking-wider">
                            Scheduled Class • {liveNowClass.dayOfWeek} ({liveNowClass.startTime})
                          </span>
                        )}
                      </div>
                      <h3 className="text-2xl font-serif-heading text-[#2D1C12]">
                        {liveNowClass.subject}: {liveNowClass.topic}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#7D6456]">
                        Class {liveNowClass.classLevel} {liveNowClass.board} • {liveNowClass.startTime} – {liveNowClass.endTime}. Clicking Join automatically marks your attendance &amp; join time for parents.
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                      <button
                        type="button"
                        onClick={() => handleJoinClass(liveNowClass)}
                        className="px-6 py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Video className="w-4 h-4" />
                        <span>Join Google Meet &amp; Mark Present</span>
                      </button>

                      <a
                        href="/doubt-hub"
                        className="px-5 py-3.5 bg-white hover:bg-[#F2ECE1] border border-[#E8E0D2] text-[#2D1C12] font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2"
                      >
                        <span>Ask Doubt</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white rounded-3xl p-8 border border-[#E8E0D2] text-center space-y-2">
                    <p className="font-bold text-sm text-[#2D1C12]">No scheduled class links yet for Class {student.classLevel} ({student.batchNo}).</p>
                    <p className="text-xs text-[#7D6456]">Your teacher will upload today&apos;s Google Meet link shortly.</p>
                  </div>
                )}

                {/* All Upcoming / Batch Meet Links */}
                <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-serif-heading text-[#2D1C12]">
                        Batch Google Meet Schedule (Class {student.classLevel} • {student.batchNo})
                      </h3>
                      <p className="text-xs text-[#7D6456]">
                        Teacher-uploaded links automatically sync here for your class &amp; day
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full">
                      {liveClasses.length} Scheduled
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                    {liveClasses.map((slot) => (
                      <div
                        key={slot.id}
                        className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 ${
                          slot.isLive
                            ? 'border-[#1F6E4A] bg-[#F5FAF7] ring-1 ring-[#1F6E4A]'
                            : 'border-[#E8E0D2] bg-[#FAF7F2]'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-[#7D6456] uppercase tracking-wider">
                              {slot.dayOfWeek} • {slot.batchNo}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                slot.isLive
                                  ? 'bg-[#EAF4EE] text-[#18573B]'
                                  : 'bg-[#FCEFDF] text-[#C8521A]'
                              }`}
                            >
                              {slot.isLive ? '● LIVE NOW' : `${slot.startTime}`}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-[#2D1C12]">{slot.subject}</h4>
                          <p className="text-xs text-[#5A3F31]">{slot.topic}</p>
                          <p className="text-[11px] text-[#7D6456]">
                            {slot.startTime} – {slot.endTime}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleJoinClass(slot)}
                          className={`w-full py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                            slot.isLive
                              ? 'bg-[#1F6E4A] hover:bg-[#18573B] text-white'
                              : 'bg-white hover:bg-[#FCEFDF] border border-[#E4D7C4] text-[#2D1C12]'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>{slot.isLive ? 'Join Live Meeting' : 'Join Google Meet'}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Owner-Published Notices & Important Links */}
                {announcementsList.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-serif-heading text-[#2D1C12] flex items-center gap-2">
                          <Bell className="w-4 h-4 text-[#C8521A]" />
                          <span>Batch Announcements &amp; Important Links</span>
                        </h3>
                        <p className="text-xs text-[#7D6456]">
                          Updated live by V.S. Sir from the Owner Admin panel
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {announcementsList.map((item) => (
                        <div
                          key={item.id}
                          className="p-4 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#FCEFDF] text-[#7A3614] border border-[#F2DECD]">
                                {item.category}
                              </span>
                              <span className="text-[10px] font-bold text-[#7D6456]">
                                {item.classLevel === 0 ? 'All Classes' : `Class ${item.classLevel}`} • {item.batchNo}
                              </span>
                            </div>
                            <h4 className="font-bold text-sm text-[#2D1C12]">{item.title}</h4>
                            <p className="text-xs text-[#5A3F31]">{item.message}</p>
                          </div>

                          {item.actionUrl && (
                            <a
                              href={item.actionUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white text-xs font-bold shadow-xs"
                            >
                              <span>{item.actionLabel || 'Open Link'}</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                  </>
                )}
              </div>
            )}

            {/* Tab 2: My Attendance Log */}
            {activeTab === 'attendance' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                      My Class Attendance &amp; Join/Leave Timestamps
                    </h3>
                    <p className="text-xs text-[#7D6456]">
                      Automatically shared live with your Parent Portal dashboard
                    </p>
                  </div>
                  {activeAttendanceId && (
                    <button
                      type="button"
                      onClick={handleLeaveClass}
                      className="px-4 py-2 rounded-xl bg-[#C8521A] text-white text-xs font-bold cursor-pointer"
                    >
                      Mark Left Class Now
                    </button>
                  )}
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                        <th className="py-3 px-4 font-bold">Date</th>
                        <th className="py-3 px-4 font-bold">Subject &amp; Batch</th>
                        <th className="py-3 px-4 font-bold">Joined At</th>
                        <th className="py-3 px-4 font-bold">Left At</th>
                        <th className="py-3 px-4 font-bold">Duration</th>
                        <th className="py-3 px-4 font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2ECE1]">
                      {attendanceLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-[#FAF7F2]">
                          <td className="py-3 px-4 font-bold text-[#2D1C12]">{log.date}</td>
                          <td className="py-3 px-4 text-[#5A3F31]">
                            <strong>{log.subject}</strong>
                            <span className="block text-[10px] text-[#7D6456]">{log.batchNo} • {log.topic}</span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[#1F6E4A] font-bold">{log.joinedTimeDisplay}</td>
                          <td className="py-3 px-4 font-mono text-[#5A3F31]">{log.leftTimeDisplay || 'Active'}</td>
                          <td className="py-3 px-4 text-[#7D6456]">
                            {log.durationMinutes ? `${log.durationMinutes} mins` : 'Ongoing'}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                log.status === 'Present'
                                  ? 'bg-[#EAF4EE] text-[#18573B]'
                                  : log.status === 'In Class'
                                  ? 'bg-[#FCEFDF] text-[#C8521A]'
                                  : 'bg-[#FDEDEC] text-[#B03A2E]'
                              }`}
                            >
                              {log.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 3: Homework & Assignments */}
            {activeTab === 'homework' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-6">
                <div>
                  <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                    Active Homework &amp; Chapter Practice Sheets
                  </h3>
                  <p className="text-xs text-[#7D6456] mt-1">
                    Submit your completed practice sheets for teacher grading.
                  </p>
                </div>

                <div className="space-y-4">
                  {homeworkList.map((hw) => {
                    const isDone = hw.status === 'Submitted' || hw.status.includes('Checked');
                    return (
                      <div
                        key={hw.id}
                        className="p-5 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-[#C8521A] bg-[#FCEFDF] px-2.5 py-0.5 rounded-full border border-[#F2DECD]">
                              {hw.subject}
                            </span>
                            <span className="text-xs text-[#7D6456]">Due: {hw.dueDate}</span>
                          </div>
                          <h4 className="font-bold text-sm text-[#2D1C12]">{hw.title}</h4>
                          <span className="text-xs text-[#7D6456]">
                            {hw.questionsCount} problems • Board Exam Pattern
                          </span>
                          {hw.resourceUrl && (
                            <div className="pt-1">
                              <a
                                href={hw.resourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-bold text-[#C8521A] hover:underline"
                              >
                                <span>Open Worksheet / Reference Link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          {isDone ? (
                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#18573B] bg-[#EAF4EE] px-3 py-1.5 rounded-xl border border-[#C6E0D1]">
                              <CheckCircle2 className="w-4 h-4 text-[#1F6E4A]" />
                              <span>{hw.status.includes('Checked') ? hw.status : 'Submitted'}</span>
                            </span>
                          ) : (
                            <button
                              onClick={() => handleSubmitHomework(hw)}
                              disabled={submittingHwId === hw.id}
                              className="px-4 py-2 bg-[#C8521A] hover:bg-[#B44613] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer"
                            >
                              <Upload className="w-3.5 h-3.5" />
                              <span>{submittingHwId === hw.id ? 'Uploading...' : 'Mark Submitted'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 4: My Doubts */}
            {activeTab === 'doubts' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                      My Submitted Academic Doubts
                    </h3>
                    <p className="text-xs text-[#7D6456] mt-1">
                      All your questions and Sir&apos;s solutions in one place.
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <a
                      href="/doubt-hub"
                      className="px-4 py-2 bg-[#C8521A] hover:bg-[#B44613] text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center gap-1.5"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>Ask New Doubt</span>
                    </a>

                    <a
                      href={buildWhatsAppUrl('Hi Sir! I have an urgent question.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-[#EAF4EE] hover:bg-[#1F6E4A] text-[#18573B] hover:text-white border border-[#C6E0D1] text-xs font-bold rounded-xl transition flex items-center gap-1.5"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>WhatsApp Sir</span>
                    </a>
                  </div>
                </div>

                <div className="space-y-4">
                  {studentDoubts.map((doubt) => (
                    <div key={doubt.id} className="p-5 rounded-2xl border border-[#C6E0D1] bg-[#F5FAF7] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#18573B] bg-[#EAF4EE] px-2.5 py-0.5 rounded-full">
                          {doubt.subject} • {doubt.topic} • {doubt.status === 'answered' ? 'Solved' : 'Pending'}
                        </span>
                        <span className="text-xs text-[#7D6456]">
                          Answered by {doubt.answeredBy || 'V.S. Sir'}
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#2D1C12]">{doubt.question}</h4>
                      {doubt.solution && (
                        <div className="p-3 bg-white rounded-xl border border-[#DCECE3] font-mono text-xs text-[#2D1C12] whitespace-pre-line leading-relaxed">
                          {doubt.solution}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 5: Study Notes */}
            {activeTab === 'notes' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                      Course Notes &amp; Formula Compendiums
                    </h3>
                    <p className="text-xs text-[#7D6456] mt-1">
                      Included free with your active batch enrollment.
                    </p>
                  </div>
                </div>

                {dataLoaded && !hasUnlockedCourse ? (
                  <div className="p-8 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] text-center space-y-4">
                    <h4 className="text-lg font-serif-heading text-[#2D1C12]">
                      Course Notes Locked Until Payment
                    </h4>
                    <p className="text-xs sm:text-sm text-[#7D6456] max-w-md mx-auto">
                      Buy and verify your course fee to unlock all batch PDF notes, formula sheets, and study links.
                    </p>
                    <a
                      href="/courses"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition"
                    >
                      <span>Choose Your Course</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {studyNotesList.length === 0 ? (
                    <div className="col-span-full p-6 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] text-center text-xs text-[#7D6456]">
                      No study notes published for your batch yet. Check back soon.
                    </div>
                  ) : (
                    studyNotesList.map((note) => (
                      <div
                        key={note.id}
                        className="p-5 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="w-9 h-9 rounded-xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center font-bold">
                              <BookOpen className="w-5 h-5" />
                            </div>
                            <span className="text-[10px] font-bold text-[#7D6456]">
                              {note.subject} • {note.classLevel === 0 ? 'All Classes' : `Class ${note.classLevel}`}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-[#2D1C12] leading-snug">{note.title}</h4>
                          <span className="text-xs text-[#7D6456] block">
                            {note.pages} • {note.format}
                          </span>
                        </div>

                        {note.resourceUrl ? (
                          <a
                            href={note.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-2 bg-white hover:bg-[#FCEFDF] border border-[#E8E0D2] hover:border-[#C8521A] text-[#2D1C12] text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-[#C8521A]" />
                            <span>Open Uploaded Note Link</span>
                          </a>
                        ) : (
                          <button
                            onClick={async () => {
                              const res = await fetch(`/api/notes/download?noteId=${encodeURIComponent(note.id)}`);
                              const data = (await res.json()) as {
                                mode?: string;
                                downloadUrl?: string;
                                previewContent?: string;
                              };
                              if (data.mode === 'r2' && data.downloadUrl) {
                                window.open(data.downloadUrl, '_blank');
                              } else if (data.previewContent) {
                                const blob = new Blob([data.previewContent], { type: 'text/plain' });
                                const url = URL.createObjectURL(blob);
                                const a = document.createElement('a');
                                a.href = url;
                                a.download = `${note.id}.txt`;
                                a.click();
                                URL.revokeObjectURL(url);
                              }
                            }}
                            className="w-full py-2 bg-white hover:bg-[#FCEFDF] border border-[#E8E0D2] hover:border-[#C8521A] text-[#2D1C12] text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5 text-[#C8521A]" />
                            <span>Download PDF</span>
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
                )}
              </div>
            )}

            {/* Tab 6: Fee Invoices */}
            {activeTab === 'invoices' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs space-y-6">
                <div>
                  <h3 className="text-xl font-serif-heading text-[#2D1C12]">
                    Official Fee Invoices &amp; Receipts
                  </h3>
                  <p className="text-xs text-[#7D6456] mt-1">
                    Download or print your paid course &amp; study notes invoices anytime.
                  </p>
                </div>

                {invoices.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] text-center space-y-2">
                    <p className="text-xs font-bold text-[#2D1C12]">No invoices found for {student.userId}</p>
                    <a href="/courses" className="text-xs font-bold text-[#C8521A] hover:underline inline-block">
                      Book a Course to generate your first Invoice →
                    </a>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className="p-4 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#C8521A]">
                              {inv.invoiceNumber || inv.orderReference}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF4EE] text-[#18573B]">
                              Paid ₹{inv.totalAmount.toLocaleString('en-IN')}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-[#2D1C12]">{inv.title}</h4>
                          <p className="text-[#7D6456]">
                            UTR: <span className="font-mono">{inv.utr}</span> • Batch: {inv.batchNo || student.batchNo}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            openPrintableInvoice({
                              invoiceNumber: inv.invoiceNumber || inv.orderReference,
                              orderReference: inv.orderReference,
                              studentName: inv.customerName,
                              studentPhone: inv.customerPhone,
                              studentUserId: inv.studentUserId || student.userId,
                              batchNo: inv.batchNo || student.batchNo,
                              title: inv.title,
                              amount: inv.totalAmount,
                              utr: inv.utr,
                            })
                          }
                          className="px-4 py-2.5 bg-white hover:bg-[#FCEFDF] border border-[#E4D7C4] text-[#2D1C12] text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shrink-0"
                        >
                          <Download className="w-3.5 h-3.5 text-[#C8521A]" />
                          <span>Print / Download Invoice</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </section>

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}
