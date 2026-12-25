'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { openPrintableInvoice } from '@/lib/invoice';
import {
  ShieldCheck,
  Clock,
  LogOut,
  Sparkles,
  Download,
  Laptop,
  TrendingUp,
  BookOpen,
  CalendarCheck,
  Award,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface LiveClassRow {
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

interface AttendanceLogRow {
  id: string;
  studentUserId: string;
  studentName: string;
  studentPhone: string;
  classLevel: number;
  batchNo: string;
  subject: string;
  topic: string;
  date: string;
  joinedTimeDisplay: string;
  leftTimeDisplay?: string;
  durationMinutes?: number;
  status: string;
  punctuality?: string;
  faculty?: string;
}

interface WardBookingRow {
  id: string;
  bookingCode: string;
  courseTitle: string;
  teacherName: string;
  date: string;
  displayTime: string;
  parentPhone: string;
  status: string;
}

interface SubjectAttendanceRow {
  subject: string;
  sessions: number;
  present: number;
  minutes: number;
  ratePct: number;
}

interface TopicScoreItem {
  topic: string;
  scored: number;
  maxMarks: number;
}

interface WeeklyTestRow {
  id: string;
  title: string;
  subject: string;
  date: string;
  marksObtained: number;
  totalMarks: number;
  highestMarks?: number;
  percentage: number;
  batchAverage: number;
  rank: string;
  accuracyPct?: number;
  timeTaken?: string;
  remark: string;
  teacherFeedback?: string;
  topicBreakdown?: TopicScoreItem[];
}

interface ScoreTrendItem {
  id: string;
  label: string;
  subject: string;
  percentage: number;
}

interface SubjectScoreRow {
  subject: string;
  averagePct: number;
  batchAvgPct: number;
  delta: string;
  testsCount?: number;
}

interface AssignmentGivenRow {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  questionsCount: number;
}

const DEFAULT_SUBJECT_ATTENDANCE: SubjectAttendanceRow[] = [
  { subject: 'Mathematics', sessions: 4, present: 4, minutes: 364, ratePct: 100 },
  { subject: 'Science', sessions: 3, present: 2, minutes: 178, ratePct: 67 },
  { subject: 'Social Science', sessions: 1, present: 1, minutes: 88, ratePct: 100 },
];

const DEFAULT_SUBJECT_SCORES: SubjectScoreRow[] = [
  { subject: 'Mathematics', averagePct: 87, batchAvgPct: 72, delta: '+15% vs batch', testsCount: 3 },
  { subject: 'Science', averagePct: 86, batchAvgPct: 72, delta: '+14% vs batch', testsCount: 2 },
  { subject: 'Social Science', averagePct: 84, batchAvgPct: 72, delta: '+12% vs batch', testsCount: 1 },
];

export default function ParentPortalPage() {
  const { user, isAuthenticated, isAuthLoading, logout, loginWithPhone, openLoginModal } = useAuth();

  const [reportSection, setReportSection] = useState<'all' | 'attendance' | 'scores' | 'assignments'>('all');
  const [expandedAttendanceSubject, setExpandedAttendanceSubject] = useState<string | null>('Mathematics');
  const [expandedTestId, setExpandedTestId] = useState<string | null>('wt-1');

  // Direct Parent Phone + OTP Login states
  const [parentPhoneInput, setParentPhoneInput] = useState('');
  const [parentOtpSent, setParentOtpSent] = useState(false);
  const [parentOtpInput, setParentOtpInput] = useState('');
  const [parentLoginError, setParentLoginError] = useState('');
  const [parentLoggingIn, setParentLoggingIn] = useState(false);

  const [liveClasses, setLiveClasses] = useState<LiveClassRow[]>([]);
  const [wardAttendance, setWardAttendance] = useState<AttendanceLogRow[]>([]);
  const [wardBookings, setWardBookings] = useState<WardBookingRow[]>([]);
  const [attendanceSummary, setAttendanceSummary] = useState<{
    isSample?: boolean;
    attendancePct: number;
    sessionsLogged: number;
    presentSessions: number;
    totalMinutes: number;
    avgDurationMinutes: number;
    subjectAttendance: SubjectAttendanceRow[];
  }>({
    isSample: true,
    attendancePct: 88,
    sessionsLogged: 0,
    presentSessions: 0,
    totalMinutes: 0,
    avgDurationMinutes: 90,
    subjectAttendance: DEFAULT_SUBJECT_ATTENDANCE,
  });
  const [scoreSummary, setScoreSummary] = useState<{
    isSample?: boolean;
    averageScorePct: number;
    improvementDelta: string;
    testsTaken: number;
    highestScorePct: number;
    subjectScores: SubjectScoreRow[];
    scoreTrend?: ScoreTrendItem[];
    weeklyTests: WeeklyTestRow[];
  }>({
    isSample: true,
    averageScorePct: 86,
    improvementDelta: '+13% growth since Oct',
    testsTaken: 6,
    highestScorePct: 93,
    subjectScores: DEFAULT_SUBJECT_SCORES,
    scoreTrend: [],
    weeklyTests: [],
  });
  const [assignmentsGivenCount, setAssignmentsGivenCount] = useState<number>(3);
  const [assignmentsGiven, setAssignmentsGiven] = useState<AssignmentGivenRow[]>([]);
  const [liveFeeStatus, setLiveFeeStatus] = useState<{
    currentMonth: string;
    status: string;
    amount: number;
    dueDate: string;
    receiptId: string;
  } | null>(null);

  const loadPortalData = useCallback(async () => {
    try {
      const params = new URLSearchParams({
        student: user?.studentName || 'Student',
        phone: user?.phone || '',
        userId: user?.userId || '',
      });
      const parentRes = await fetch(`/api/parent?${params.toString()}`, { cache: 'no-store' });
      if (parentRes.ok) {
        const data = (await parentRes.json()) as {
          liveClasses?: LiveClassRow[];
          attendance?: AttendanceLogRow[];
          wardBookings?: WardBookingRow[];
          attendanceSummary?: {
            isSample?: boolean;
            attendancePct: number;
            sessionsLogged: number;
            presentSessions: number;
            totalMinutes: number;
            avgDurationMinutes: number;
            subjectAttendance: SubjectAttendanceRow[];
          };
          scoreSummary?: {
            isSample?: boolean;
            averageScorePct: number;
            improvementDelta: string;
            testsTaken: number;
            highestScorePct: number;
            subjectScores: SubjectScoreRow[];
            scoreTrend?: ScoreTrendItem[];
            weeklyTests: WeeklyTestRow[];
          };
          assignmentsGivenCount?: number;
          assignmentsGiven?: AssignmentGivenRow[];
          feeStatus?: {
            currentMonth: string;
            status: string;
            amount: number;
            dueDate: string;
            receiptId: string;
          };
        };
        if (Array.isArray(data.liveClasses)) setLiveClasses(data.liveClasses);
        if (Array.isArray(data.attendance)) setWardAttendance(data.attendance);
        if (Array.isArray(data.wardBookings)) setWardBookings(data.wardBookings);
        if (data.attendanceSummary) setAttendanceSummary(data.attendanceSummary);
        if (data.scoreSummary) setScoreSummary(data.scoreSummary);
        if (typeof data.assignmentsGivenCount === 'number') {
          setAssignmentsGivenCount(data.assignmentsGivenCount);
        }
        if (Array.isArray(data.assignmentsGiven)) {
          setAssignmentsGiven(data.assignmentsGiven);
        }
        if (data.feeStatus) setLiveFeeStatus(data.feeStatus);
      }
    } catch {
      // Ignore transient errors
    }
  }, [user?.studentName, user?.phone, user?.userId]);

  useEffect(() => {
    if (isAuthenticated) {
      loadPortalData();
    }
  }, [isAuthenticated, loadPortalData]);

  const handleSendParentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setParentLoginError('');
    const digits = parentPhoneInput.replace(/\D/g, '').slice(-10);
    if (digits.length < 10) {
      setParentLoginError('Enter the 10-digit parent or student mobile number used at purchase.');
      return;
    }
    setParentLoggingIn(true);
    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: 'phone', identifier: digits }),
      });
      if (!res.ok) {
        const d = (await res.json()) as { error?: string };
        setParentLoginError(d.error || 'Could not send OTP.');
        return;
      }
      setParentOtpSent(true);
    } finally {
      setParentLoggingIn(false);
    }
  };

  const handleVerifyParentOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setParentLoginError('');
    const digits = parentPhoneInput.replace(/\D/g, '').slice(-10);
    if (parentOtpInput.trim().length < 4) {
      setParentLoginError('Enter the 4-digit OTP.');
      return;
    }
    setParentLoggingIn(true);
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'phone',
          identifier: digits,
          otp: parentOtpInput.trim(),
          role: 'parent',
        }),
      });
      const data = (await res.json()) as { authenticated?: boolean; error?: string };
      if (!res.ok || !data.authenticated) {
        setParentLoginError(data.error || 'Invalid OTP or phone number not linked to a student.');
        return;
      }
      await loginWithPhone(digits, parentOtpInput.trim(), 'parent');
    } finally {
      setParentLoggingIn(false);
    }
  };

  const studentData = {
    userId: user?.userId || 'VSE-1042',
    name: user?.studentName || 'Student',
    class: user?.studentClass || 10,
    board: user?.studentBoard || 'CBSE',
    batchNo: user?.batchNo || 'Batch A1',
    batch: `Class ${user?.studentClass || 10} ${user?.studentBoard || 'CBSE'} (${user?.batchNo || 'Batch A1'})`,
    attendancePct: attendanceSummary.attendancePct,
    avgScore: scoreSummary.averageScorePct,
    assignmentsGivenCount,
    feeStatus: liveFeeStatus || {
      currentMonth: 'Current Cycle',
      status: 'Paid',
      amount: 2120,
      dueDate: 'Paid',
      receiptId: user?.invoiceNumber || 'INV-2026-8419',
    },
  };

  const wardClasses = liveClasses.filter(
    (c) =>
      c.classLevel === studentData.class &&
      (c.batchNo.toLowerCase() === studentData.batchNo.toLowerCase() ||
        c.batchNo.toLowerCase() === 'all batches')
  );
  const activeWardClass = wardClasses.find((c) => c.isLive) || wardClasses[0];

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

      <section className="flex-1 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {isAuthLoading ? (
          <div className="py-24 text-center text-sm font-semibold text-[#7D6456]">
            Loading Parent Dashboard...
          </div>
        ) : !isAuthenticated ? (
          <div className="max-w-lg mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-[#E8E0D2] shadow-xl space-y-6">
            <div className="bg-gradient-to-br from-[#FFF9F0] to-[#FDF2E3] rounded-3xl p-6 sm:p-10 border border-[#F2DECD] shadow-xl grid md:grid-cols-2 gap-8 items-center">
              <div className="space-y-5 text-center md:text-left">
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

                <div className="inline-block px-4 py-1.5 rounded-full bg-white border border-[#F2DECD] text-xs font-bold text-[#C8521A] shadow-sm">
                  Your Child&apos;s Success, Our Priority
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  <div className="bg-white rounded-2xl p-3 border border-[#F2DECD] text-center shadow-sm">
                    <span className="text-[11px] font-extrabold text-[#2D1C12] block">Track Progress</span>
                  </div>
                  <div className="bg-white rounded-2xl p-3 border border-[#F2DECD] text-center shadow-sm">
                    <span className="text-[11px] font-extrabold text-[#2D1C12] block">Stay Connected</span>
                  </div>
                  <div className="bg-white rounded-2xl p-3 border border-[#F2DECD] text-center shadow-sm">
                    <span className="text-[11px] font-extrabold text-[#2D1C12] block">Better Learning</span>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1 text-center md:text-left">
                  <h1 className="text-3xl sm:text-4xl font-extrabold text-[#1E293B]">
                    Parent <span className="text-[#C8521A]">Portal</span>
                  </h1>
                  <p className="text-xs sm:text-sm text-[#7D6456]">
                    Track your child&apos;s progress &amp; stay connected
                  </p>
                </div>

            {!parentOtpSent ? (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setParentLoginError('');
                  const email = parentPhoneInput.trim();
                  if (!email.includes('@')) {
                    setParentLoginError('Please enter a valid email address.');
                    return;
                  }
                  setParentLoggingIn(true);
                  const { error } = await supabase.auth.signInWithOtp({ email });
                  setParentLoggingIn(false);
                  if (error) {
                    setParentLoginError(error.message || 'Failed to send OTP.');
                  } else {
                    setParentOtpSent(true);
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                    Parent Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="parent@example.com"
                    value={parentPhoneInput}
                    onChange={(e) => setParentPhoneInput(e.target.value)}
                    className="w-full rounded-xl border border-[#E8E0D2] bg-[#FAF7F2] px-4 py-3 text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>
                {parentLoginError && (
                  <p className="text-xs text-red-600 font-medium">{parentLoginError}</p>
                )}
                <button
                  type="submit"
                  disabled={parentLoggingIn}
                  className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition cursor-pointer"
                >
                  {parentLoggingIn ? 'Sending OTP...' : 'Send Email OTP'}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await supabase.auth.signInWithOAuth({
                      provider: 'google',
                      options: { redirectTo: `${window.location.origin}/parent-portal` },
                    });
                  }}
                  className="w-full py-3.5 bg-white hover:bg-[#FAF7F2] border border-[#E4D7C4] text-[#2D1C12] font-bold text-xs sm:text-sm rounded-xl shadow-sm transition cursor-pointer"
                >
                  Continue with Google
                </button>
              </form>
            ) : (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setParentLoginError('');
                  setParentLoggingIn(true);
                  const { error } = await supabase.auth.verifyOtp({
                    email: parentPhoneInput.trim(),
                    token: parentOtpInput.trim(),
                    type: 'email',
                  });
                  setParentLoggingIn(false);
                  if (error) {
                    setParentLoginError(error.message || 'Invalid OTP code.');
                  } else {
                    window.location.reload();
                  }
                }}
                className="space-y-4"
              >
                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                    Enter 6-Digit OTP sent to {parentPhoneInput}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    placeholder="Enter OTP code"
                    value={parentOtpInput}
                    onChange={(e) => setParentOtpInput(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-center text-lg font-black tracking-widest text-[#2D1C12]"
                  />
                  <div className="mt-2 flex justify-end text-[11px] text-[#7D6456]">
                    <button
                      type="button"
                      onClick={() => setParentOtpSent(false)}
                      className="hover:underline cursor-pointer"
                    >
                      Change email
                    </button>
                  </div>
                </div>
                {parentLoginError && (
                  <p className="text-xs text-red-600 font-medium">{parentLoginError}</p>
                )}
                <button
                  type="submit"
                  disabled={parentLoggingIn}
                  className="w-full py-3.5 bg-[#1F6E4A] hover:bg-[#18573B] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition cursor-pointer"
                >
                  {parentLoggingIn ? 'Verifying...' : 'Verify OTP & View Ward Report'}
                </button>
              </form>
            )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#F2ECE1] text-center">
              <button
                type="button"
                onClick={() => openLoginModal('parent')}
                className="text-xs font-bold text-[#5A3F31] hover:text-[#C8521A] cursor-pointer"
              >
                Or Sign In via Student User ID (VSE-XXXX)
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in">
            {/* Top Parent Banner */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#2D1C12] text-white flex items-center justify-center font-bold text-xl font-serif">
                  {studentData.name.charAt(0)}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-serif-heading text-[#2D1C12]">
                      {studentData.name}
                    </h1>
                    <span className="text-[10px] font-bold bg-[#EAF4EE] text-[#18573B] px-2.5 py-0.5 rounded-full border border-[#C6E0D1]">
                      ID: {studentData.userId}
                    </span>
                  </div>
                  <span className="text-xs text-[#7D6456] block mt-0.5">
                    {studentData.batch} • Parent Account: <strong>{user?.name || user?.identifier}</strong>
                  </span>
                </div>
              </div>

              <button
                onClick={logout}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#5A3F31] hover:text-[#C8521A] text-xs font-bold border border-[#E8E0D2] hover:border-[#C8521A]/40 transition flex items-center gap-1.5 cursor-pointer self-start"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-8 space-y-6">
                {/* Live Class Alert Card */}
                <div className="bg-gradient-to-r from-[#2D1C12] to-[#432B1D] text-white rounded-3xl p-6 sm:p-7 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#C8521A] animate-ping"></span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F4C983]">
                        {activeWardClass?.isLive ? 'Meeting Is Live Now' : 'Scheduled Live Session'}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold">
                      {activeWardClass
                        ? `${activeWardClass.subject} • ${activeWardClass.topic}`
                        : 'Mathematics • Quadratic Equations'}
                    </h3>
                    <div className="text-xs text-[#D5C3AA] flex items-center gap-4 pt-1">
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />{' '}
                        {activeWardClass
                          ? `${activeWardClass.dayOfWeek}, ${activeWardClass.startTime} – ${activeWardClass.endTime}`
                          : '5:30 PM – 7:00 PM'}
                      </span>
                      <span>Batch: {activeWardClass?.batchNo || studentData.batchNo}</span>
                    </div>
                  </div>
                  <a
                    href={activeWardClass?.meetLink || SITE_CONFIG.liveMeetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
                  >
                    <Laptop className="w-4 h-4" />
                    <span>Open Meet Link</span>
                  </a>
                </div>

                {/* Live Attendance Table */}
                {(reportSection === 'all' || reportSection === 'attendance') && (
                <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E0D2] shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE1] pb-3">
                    <div>
                      <h3 className="font-bold text-sm text-[#2D1C12]">
                        Live Class Attendance (Join &amp; Leave Time)
                      </h3>
                      <span className="text-[11px] text-[#7D6456]">
                        Real-time log recorded automatically when your child joins/leaves Google Meet
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {attendanceSummary.isSample && (
                        <span className="text-[10px] font-bold text-[#7A3614] bg-[#FCEFDF] px-2.5 py-1 rounded-full border border-[#F2DECD]">
                          Sample Preview Data
                        </span>
                      )}
                      <span className="text-[11px] font-bold text-[#18573B] bg-[#EAF4EE] px-2.5 py-1 rounded-full">
                        {wardAttendance.length} Sessions Logged
                      </span>
                    </div>
                  </div>

                  {wardAttendance.length === 0 ? (
                    <p className="text-xs text-[#7D6456] py-4 text-center">
                      No live session joins recorded yet for {studentData.name}.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                            <th className="py-2.5 px-3 font-bold">Date</th>
                            <th className="py-2.5 px-3 font-bold">Subject &amp; Topic</th>
                            <th className="py-2.5 px-3 font-bold">Joined At</th>
                            <th className="py-2.5 px-3 font-bold">Left At</th>
                            <th className="py-2.5 px-3 font-bold">Duration</th>
                            <th className="py-2.5 px-3 font-bold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#F2ECE1]">
                          {wardAttendance.map((log) => (
                            <tr key={log.id} className="hover:bg-[#FAF7F2]">
                              <td className="py-2.5 px-3 font-bold text-[#2D1C12] whitespace-nowrap">{log.date}</td>
                              <td className="py-2.5 px-3 text-[#5A3F31]">
                                <strong className="text-[#2D1C12] block">{log.subject}</strong>
                                <span className="text-[11px] text-[#7D6456]">{log.topic}</span>
                              </td>
                              <td className="py-2.5 px-3 font-mono font-bold text-[#1F6E4A] whitespace-nowrap">
                                {log.joinedTimeDisplay}
                                {log.punctuality && (
                                  <span className="block font-sans text-[10px] font-semibold text-[#7D6456]">
                                    {log.punctuality}
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-[#5A3F31] whitespace-nowrap">
                                {log.leftTimeDisplay || 'In Class'}
                              </td>
                              <td className="py-2.5 px-3 text-[#7D6456] whitespace-nowrap">
                                {log.durationMinutes ? `${log.durationMinutes} mins` : '0 mins'}
                              </td>
                              <td className="py-2.5 px-3">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    log.status === 'Present'
                                      ? 'bg-[#EAF4EE] text-[#18573B]'
                                      : log.status === 'Absent'
                                      ? 'bg-[#FEF2F2] text-[#991B1B]'
                                      : 'bg-[#FCEFDF] text-[#C8521A]'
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
                  )}
                </div>
                )}

                {/* Booked 1-on-1 & Demo Classes */}
                {wardBookings.length > 0 && (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E0D2] shadow-2xs space-y-3">
                    <div className="flex items-center justify-between border-b border-[#F2ECE1] pb-3">
                      <h3 className="font-bold text-sm text-[#2D1C12]">
                        Booked 1-on-1 &amp; Demo Classes
                      </h3>
                      <span className="text-[11px] font-bold text-[#C8521A] bg-[#FCEFDF] px-2.5 py-0.5 rounded-full">
                        Parent Phone: {user?.parentPhone || wardBookings[0]?.parentPhone || 'Linked'}
                      </span>
                    </div>
                    <div className="space-y-2 text-xs">
                      {wardBookings.map((b) => (
                        <div
                          key={b.id}
                          className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#EFE8DC] flex flex-wrap items-center justify-between gap-2"
                        >
                          <div>
                            <strong className="text-[#2D1C12]">{b.courseTitle}</strong>
                            <span className="block text-[11px] text-[#7D6456]">
                              {b.date} • {b.displayTime} • Mentor: {b.teacherName}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF4EE] text-[#18573B] uppercase">
                            {b.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top 3 Summary Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => setReportSection('attendance')}
                    className={`text-left bg-white rounded-2xl p-5 border transition shadow-2xs cursor-pointer ${
                      reportSection === 'attendance'
                        ? 'border-[#C8521A] ring-2 ring-[#C8521A]/15'
                        : 'border-[#E8E0D2] hover:border-[#C8521A]/50'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-[#7D6456] block">Attendance</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl font-black text-[#2D1C12]">{studentData.attendancePct}%</span>
                      <span className="text-[10px] text-[#1F6E4A] font-bold">
                        +{wardAttendance.length} logged
                      </span>
                    </div>
                    <span className="text-[11px] text-[#7D6456] block mt-1">
                      {attendanceSummary.totalMinutes > 0
                        ? `${attendanceSummary.totalMinutes} live mins logged`
                        : 'Subject-wise & join logs →'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportSection('scores')}
                    className={`text-left bg-white rounded-2xl p-5 border transition shadow-2xs cursor-pointer ${
                      reportSection === 'scores'
                        ? 'border-[#C8521A] ring-2 ring-[#C8521A]/15'
                        : 'border-[#E8E0D2] hover:border-[#C8521A]/50'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-[#7D6456] block">Average Score</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl font-black text-[#2D1C12]">{studentData.avgScore}%</span>
                      <span className="text-[10px] text-[#1F6E4A] font-bold">
                        {scoreSummary.improvementDelta}
                      </span>
                    </div>
                    <span className="text-[11px] text-[#7D6456] block mt-1">
                      Across {scoreSummary.testsTaken} weekly tests →
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setReportSection('assignments')}
                    className={`text-left bg-white rounded-2xl p-5 border transition shadow-2xs cursor-pointer ${
                      reportSection === 'assignments'
                        ? 'border-[#C8521A] ring-2 ring-[#C8521A]/15'
                        : 'border-[#E8E0D2] hover:border-[#C8521A]/50'
                    }`}
                  >
                    <span className="text-[11px] font-bold text-[#7D6456] block">Assignments Given</span>
                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="text-3xl font-black text-[#2D1C12]">
                        {studentData.assignmentsGivenCount}
                      </span>
                      <span className="text-[10px] text-[#C8521A] font-bold">Given to batch</span>
                    </div>
                    <span className="text-[11px] text-[#7D6456] block mt-1">
                      Total sheets assigned by faculty →
                    </span>
                  </button>
                </div>

                {/* Dashboard Section Filter Pills */}
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'all' as const, label: 'Full Ward Report' },
                    { id: 'attendance' as const, label: 'Attendance Further' },
                    { id: 'scores' as const, label: 'Average Score Further' },
                    { id: 'assignments' as const, label: `Assignments Given (${studentData.assignmentsGivenCount})` },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setReportSection(tab.id)}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
                        reportSection === tab.id
                          ? 'bg-[#2D1C12] text-white shadow-xs'
                          : 'bg-white border border-[#E8E0D2] text-[#5A3F31] hover:border-[#C8521A]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Expanded Section 1: Further Attendance Breakdown */}
                {(reportSection === 'all' || reportSection === 'attendance') && (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E0D2] shadow-2xs space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE1] pb-3">
                      <div className="flex items-center gap-2">
                        <CalendarCheck className="w-4 h-4 text-[#1F6E4A]" />
                        <div>
                          <h3 className="font-bold text-sm text-[#2D1C12]">
                            Detailed Attendance &amp; Punctuality Breakdown
                          </h3>
                          <span className="text-[11px] text-[#7D6456]">
                            Subject-wise attendance consistency &amp; live class join-time records
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#18573B] bg-[#EAF4EE] px-2.5 py-1 rounded-full">
                        {attendanceSummary.attendancePct}% Overall Rate
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Attendance Rate</span>
                        <span className="text-lg font-black text-[#2D1C12]">{attendanceSummary.attendancePct}%</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Sessions Logged</span>
                        <span className="text-lg font-black text-[#2D1C12]">{attendanceSummary.sessionsLogged}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Present Count</span>
                        <span className="text-lg font-black text-[#1F6E4A]">{attendanceSummary.presentSessions}</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Avg. Class Duration</span>
                        <span className="text-lg font-black text-[#2D1C12]">
                          {attendanceSummary.avgDurationMinutes > 0
                            ? `${attendanceSummary.avgDurationMinutes} mins`
                            : '90 mins'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-[#2D1C12] block">
                        Subject-wise Attendance (Click any subject to expand session logs)
                      </span>
                      {attendanceSummary.subjectAttendance.map((sub) => {
                        const isOpen = expandedAttendanceSubject === sub.subject;
                        const subjectLogs = wardAttendance.filter(
                          (l) => (l.subject || 'Mathematics').toLowerCase() === sub.subject.toLowerCase()
                        );
                        return (
                          <div
                            key={sub.subject}
                            className="rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] p-3 space-y-2"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedAttendanceSubject(isOpen ? null : sub.subject)
                              }
                              className="w-full text-left space-y-1.5 cursor-pointer"
                            >
                              <div className="flex flex-wrap items-center justify-between text-[11px] gap-2">
                                <span className="font-bold text-[#2D1C12] flex items-center gap-1.5">
                                  <span>{sub.subject}</span>
                                  {isOpen ? (
                                    <ChevronUp className="w-3.5 h-3.5 text-[#7D6456]" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5 text-[#7D6456]" />
                                  )}
                                </span>
                                <span className="text-[#7D6456]">
                                  {sub.present}/{sub.sessions} classes ({sub.minutes} mins) •{' '}
                                  <strong className="text-[#18573B]">{sub.ratePct}%</strong>
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-[#EFE8DC] overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-[#1F6E4A]"
                                  style={{ width: `${Math.min(100, Math.max(8, sub.ratePct))}%` }}
                                />
                              </div>
                            </button>

                            {isOpen && subjectLogs.length > 0 && (
                              <div className="pt-2 border-t border-[#E8E0D2] space-y-1.5 text-[11px]">
                                {subjectLogs.map((entry) => (
                                  <div
                                    key={entry.id}
                                    className="bg-white rounded-xl px-3 py-2 border border-[#EFE8DC] flex flex-wrap items-center justify-between gap-2"
                                  >
                                    <div>
                                      <strong className="text-[#2D1C12]">{entry.date}</strong>
                                      <span className="text-[#7D6456] ml-2">{entry.topic}</span>
                                    </div>
                                    <div className="flex items-center gap-2 font-mono text-[10px]">
                                      <span className="text-[#18573B] font-bold">
                                        {entry.joinedTimeDisplay} – {entry.leftTimeDisplay || 'Live'}
                                      </span>
                                      <span className="text-[#7D6456]">
                                        ({entry.durationMinutes || 0}m)
                                      </span>
                                      <span
                                        className={`font-sans px-2 py-0.5 rounded-full font-bold ${
                                          entry.status === 'Present'
                                            ? 'bg-[#EAF4EE] text-[#18573B]'
                                            : 'bg-[#FEF2F2] text-[#991B1B]'
                                        }`}
                                      >
                                        {entry.status}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Expanded Section 2: Further Average Score Breakdown */}
                {(reportSection === 'all' || reportSection === 'scores') && (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E0D2] shadow-2xs space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE1] pb-3">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[#C8521A]" />
                        <div>
                          <h3 className="font-bold text-sm text-[#2D1C12]">
                            Average Score &amp; Weekly Test Breakdown
                          </h3>
                          <span className="text-[11px] text-[#7D6456]">
                            Subject averages, score progression &amp; expandable topic-wise marks breakdown
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {scoreSummary.isSample && (
                          <span className="text-[10px] font-bold text-[#7A3614] bg-[#FCEFDF] px-2.5 py-1 rounded-full border border-[#F2DECD]">
                            Sample Analytics Preview
                          </span>
                        )}
                        <span className="text-[11px] font-bold text-[#7A3614] bg-[#FCEFDF] px-2.5 py-1 rounded-full">
                          {scoreSummary.averageScorePct}% Avg • {scoreSummary.improvementDelta}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Overall Average</span>
                        <span className="text-lg font-black text-[#2D1C12]">{scoreSummary.averageScorePct}%</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Highest Test Score</span>
                        <span className="text-lg font-black text-[#C8521A]">{scoreSummary.highestScorePct}%</span>
                      </div>
                      <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2]">
                        <span className="text-[10px] font-bold text-[#7D6456] block">Weekly Tests Graded</span>
                        <span className="text-lg font-black text-[#2D1C12]">{scoreSummary.testsTaken} Tests</span>
                      </div>
                    </div>

                    {/* Score Progression Trend Bars */}
                    {scoreSummary.scoreTrend && scoreSummary.scoreTrend.length > 0 && (
                      <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2] space-y-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-[#2D1C12]">
                            Test-by-Test Score Progression
                          </span>
                          <span className="text-[11px] font-bold text-[#1F6E4A]">
                            {scoreSummary.improvementDelta}
                          </span>
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 items-end pt-2">
                          {scoreSummary.scoreTrend.map((point) => (
                            <button
                              key={point.id}
                              type="button"
                              onClick={() => setExpandedTestId(point.id)}
                              className="flex flex-col items-center gap-1.5 group cursor-pointer"
                            >
                              <span className="text-[11px] font-black text-[#2D1C12]">
                                {point.percentage}%
                              </span>
                              <div className="w-full h-20 bg-[#EFE8DC] rounded-xl p-1 flex items-end">
                                <div
                                  className={`w-full rounded-lg transition-all ${
                                    expandedTestId === point.id
                                      ? 'bg-[#C8521A]'
                                      : 'bg-[#2D1C12] group-hover:bg-[#C8521A]'
                                  }`}
                                  style={{ height: `${Math.max(20, point.percentage)}%` }}
                                />
                              </div>
                              <span className="text-[10px] font-semibold text-[#7D6456] text-center leading-tight">
                                {point.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Subject-wise Average Score Bars */}
                    <div className="space-y-2.5">
                      <span className="text-xs font-bold text-[#2D1C12] block">
                        Subject-wise Average vs Batch Average
                      </span>
                      {scoreSummary.subjectScores.map((row) => (
                        <div key={row.subject} className="space-y-1">
                          <div className="flex flex-wrap justify-between text-[11px]">
                            <span className="font-semibold text-[#5A3F31]">
                              {row.subject}{' '}
                              {row.testsCount ? `(${row.testsCount} tests)` : ''}
                            </span>
                            <span className="text-[#7D6456]">
                              Batch Avg: {row.batchAvgPct}% •{' '}
                              <strong className="text-[#2D1C12]">{row.averagePct}%</strong>{' '}
                              <span className="text-[#1F6E4A] font-bold">({row.delta})</span>
                            </span>
                          </div>
                          <div className="w-full h-2.5 rounded-full bg-[#EFE8DC] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#C8521A]"
                              style={{ width: `${Math.min(100, row.averagePct)}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Weekly Tests Expandable Breakdown */}
                    {scoreSummary.weeklyTests.length > 0 && (
                      <div className="space-y-2.5 pt-1">
                        <span className="text-xs font-bold text-[#2D1C12] block">
                          Weekly Test Results (Click any test for Topic-wise Marks &amp; Teacher Feedback)
                        </span>
                        {scoreSummary.weeklyTests.map((t) => {
                          const isExpanded = expandedTestId === t.id;
                          return (
                            <div
                              key={t.id}
                              className={`rounded-2xl border transition ${
                                isExpanded
                                  ? 'border-[#C8521A]/60 bg-[#FAF7F2]'
                                  : 'border-[#E8E0D2] bg-white hover:bg-[#FAF7F2]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => setExpandedTestId(isExpanded ? null : t.id)}
                                className="w-full p-3.5 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer text-xs"
                              >
                                <div className="space-y-0.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#FCEFDF] text-[#7A3614]">
                                      {t.subject}
                                    </span>
                                    <strong className="text-[#2D1C12]">{t.title}</strong>
                                  </div>
                                  <span className="text-[11px] text-[#7D6456] block">
                                    {t.date} • {t.remark}
                                  </span>
                                </div>

                                <div className="flex items-center gap-3">
                                  <div className="text-right">
                                    <strong className="text-[#2D1C12] block">
                                      {t.marksObtained}/{t.totalMarks}{' '}
                                      <span className="text-[#C8521A]">({t.percentage}%)</span>
                                    </strong>
                                    <span className="text-[10px] text-[#7D6456]">
                                      Batch Avg: {t.batchAverage}%
                                    </span>
                                  </div>
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EAF4EE] text-[#18573B]">
                                    <Award className="w-3 h-3" />
                                    {t.rank}
                                  </span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4 text-[#7D6456]" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-[#7D6456]" />
                                  )}
                                </div>
                              </button>

                              {isExpanded && (
                                <div className="px-4 pb-4 pt-2 border-t border-[#E8E0D2] space-y-3 text-xs">
                                  <div className="grid grid-cols-3 gap-2">
                                    <div className="bg-white rounded-xl p-2.5 border border-[#EFE8DC]">
                                      <span className="text-[10px] text-[#7D6456] block">Batch Highest</span>
                                      <strong className="text-[#2D1C12]">
                                        {t.highestMarks ?? t.totalMarks}/{t.totalMarks}
                                      </strong>
                                    </div>
                                    <div className="bg-white rounded-xl p-2.5 border border-[#EFE8DC]">
                                      <span className="text-[10px] text-[#7D6456] block">Accuracy</span>
                                      <strong className="text-[#1F6E4A]">
                                        {t.accuracyPct ?? t.percentage}%
                                      </strong>
                                    </div>
                                    <div className="bg-white rounded-xl p-2.5 border border-[#EFE8DC]">
                                      <span className="text-[10px] text-[#7D6456] block">Time Taken</span>
                                      <strong className="text-[#2D1C12]">{t.timeTaken || '45 mins'}</strong>
                                    </div>
                                  </div>

                                  {t.topicBreakdown && t.topicBreakdown.length > 0 && (
                                    <div className="space-y-1.5">
                                      <span className="text-[11px] font-bold text-[#5A3F31] block">
                                        Topic-wise Marks Breakdown
                                      </span>
                                      {t.topicBreakdown.map((tb) => {
                                        const pct = Math.round((tb.scored / tb.maxMarks) * 100);
                                        return (
                                          <div key={tb.topic} className="space-y-1">
                                            <div className="flex justify-between text-[11px]">
                                              <span className="text-[#2D1C12] font-medium">{tb.topic}</span>
                                              <span className="font-bold text-[#2D1C12]">
                                                {tb.scored}/{tb.maxMarks} ({pct}%)
                                              </span>
                                            </div>
                                            <div className="w-full h-1.5 rounded-full bg-[#EFE8DC] overflow-hidden">
                                              <div
                                                className="h-full rounded-full bg-[#1F6E4A]"
                                                style={{ width: `${pct}%` }}
                                              />
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}

                                  {t.teacherFeedback && (
                                    <div className="bg-white rounded-xl p-3 border border-[#EFE8DC] text-[11px] text-[#5A3F31]">
                                      <strong className="text-[#2D1C12]">Faculty Feedback: </strong>
                                      {t.teacherFeedback}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Expanded Section 3: Assignments Given ONLY (No Submitted / Pending counts) */}
                {(reportSection === 'all' || reportSection === 'assignments') && (
                  <div className="bg-white rounded-3xl p-6 sm:p-7 border border-[#E8E0D2] shadow-2xs space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F2ECE1] pb-3">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-[#C8521A]" />
                        <div>
                          <h3 className="font-bold text-sm text-[#2D1C12]">
                            Assignments Given to Batch
                          </h3>
                          <span className="text-[11px] text-[#7D6456]">
                            Shows total practice sheets &amp; homework assigned by teachers
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-[#7A3614] bg-[#FCEFDF] px-3 py-1 rounded-full">
                        {studentData.assignmentsGivenCount} Assignments Given
                      </span>
                    </div>

                    {assignmentsGiven.length === 0 ? (
                      <p className="text-xs text-[#7D6456] py-3 text-center">
                        {studentData.assignmentsGivenCount} assignments given to your child&apos;s batch.
                      </p>
                    ) : (
                      <div className="space-y-2.5 text-xs">
                        {assignmentsGiven.map((hw, idx) => (
                          <div
                            key={hw.id}
                            className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2] flex flex-wrap items-center justify-between gap-2"
                          >
                            <div>
                              <span className="text-[10px] font-black uppercase tracking-wider text-[#C8521A] block">
                                Assignment #{idx + 1} • {hw.subject}
                              </span>
                              <strong className="text-[#2D1C12] text-sm">{hw.title}</strong>
                              <span className="block text-[11px] text-[#7D6456] mt-0.5">
                                {hw.questionsCount} Questions • Target Schedule: {hw.dueDate}
                              </span>
                            </div>
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#FCEFDF] text-[#7A3614]">
                              Given
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right Column */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-white rounded-3xl p-6 border border-[#E8E0D2] shadow-2xs space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#2D1C12]">Fee Status &amp; Invoice</span>
                    <span className="text-[10px] font-bold bg-[#EAF4EE] text-[#18573B] px-2 py-0.5 rounded-full">
                      {studentData.feeStatus.status}
                    </span>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#F7F3EB] border border-[#E8E0D2] space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#7D6456]">Student User ID:</span>
                      <span className="font-mono font-bold text-[#2D1C12]">{studentData.userId}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#7D6456]">Amount Paid:</span>
                      <span className="font-bold text-[#2D1C12]">
                        ₹{studentData.feeStatus.amount.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-[#7D6456]">Invoice No:</span>
                      <span className="font-mono text-[11px] text-[#C8521A]">
                        {studentData.feeStatus.receiptId}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      openPrintableInvoice({
                        invoiceNumber: studentData.feeStatus.receiptId,
                        orderReference: studentData.feeStatus.receiptId,
                        studentName: studentData.name,
                        studentPhone: user?.phone || '8285568840',
                        studentUserId: studentData.userId,
                        batchNo: studentData.batchNo,
                        title: studentData.batch,
                        amount: studentData.feeStatus.amount,
                        utr: 'UPI-VERIFIED',
                      })
                    }
                    className="w-full py-2.5 rounded-xl border border-[#E8E0D2] hover:bg-[#F7F3EB] text-[#2D1C12] text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Official Invoice</span>
                  </button>
                </div>

                <div className="bg-[#FFFFFF] rounded-3xl p-6 border border-[#E8E0D2] shadow-2xs space-y-3">
                  <span className="text-xs font-bold text-[#2D1C12] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#C8521A]" />
                    <span>Teacher&apos;s Weekly Note</span>
                  </span>
                  <p className="text-xs text-[#5A3F31] leading-relaxed italic">
                    &ldquo;{studentData.name.split(' ')[0]} is doing exceptionally well in Quadratic formula applications and joins classes punctually.&rdquo;
                  </p>
                  <span className="text-[10px] text-[#7D6456] block font-medium">
                    — V.S. Sir (Senior Mathematics Faculty)
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}
