'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { COURSE_CATALOG } from '@/data/mockData';
import {
  ShieldCheck,
  Lock,
  LogOut,
  Video,
  Plus,
  Trash2,
  Calendar,
  Users,
  Mail,
  KeyRound,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface AdminRosterRow {
  userId?: string;
  name: string;
  phone?: string;
  parentPhone?: string;
  email?: string;
  class: string;
  attendance: string;
  fee: string;
}

interface AdminBookingRow {
  id: string;
  bookingCode: string;
  slotId: string;
  courseTitle: string;
  teacherName: string;
  date: string;
  displayTime: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  parentPhone: string;
  isFreeDemo: boolean;
  price: number;
  status: string;
  emailSentToStudent: boolean;
  emailSentToParent: boolean;
}

interface AdminSlotRow {
  id: string;
  courseId: string;
  courseTitle: string;
  teacherId: string;
  teacherName: string;
  date: string;
  displayTime: string;
  maxCapacity: number;
  remainingSeats: number;
  isFreeDemo: boolean;
  price: number;
}

interface AdminTeacherRow {
  id: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[];
}

interface EmailLogRow {
  id: string;
  to: string;
  recipientRole: string;
  subject: string;
  status: string;
}

interface AdminOrderRow {
  id: string;
  orderReference: string;
  invoiceNumber?: string;
  studentUserId?: string;
  batchNo?: string;
  customerName: string;
  customerPhone: string;
  parentPhone?: string;
  title: string;
  totalAmount: number;
  utr: string;
  paymentStatus: string;
  webhookVerified?: boolean;
}

interface AdminEnquiryRow {
  id: string;
  studentName: string;
  phone: string;
  board: string;
  classLevel: number;
  message?: string;
  source: string;
  status: string;
}

interface AdminDoubtRow {
  id: string;
  studentName: string;
  classLevel: number;
  subject: string;
  topic: string;
  question: string;
  status: string;
  solution?: string;
}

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
  batchNo: string;
  subject: string;
  date: string;
  joinedTimeDisplay: string;
  leftTimeDisplay?: string;
  durationMinutes?: number;
  status: string;
}

export default function AdminPortalPage() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [authSource, setAuthSource] = useState<'env' | 'db' | 'none'>('none');
  const [adminUsername, setAdminUsername] = useState('');

  // Login / Setup forms
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Security password change states
  const [secCurrentPass, setSecCurrentPass] = useState('');
  const [secNewUser, setSecNewUser] = useState('');
  const [secNewPass, setSecNewPass] = useState('');
  const [secMsg, setSecMsg] = useState('');
  const [secErr, setSecErr] = useState('');

  // Admin Console Data & Tabs
  const [activeTab, setActiveTab] = useState<
    'meet' | 'content' | 'bookings' | 'slots' | 'attendance' | 'roster' | 'orders' | 'enquiries' | 'doubts' | 'security'
  >('meet');
  const [liveClasses, setLiveClasses] = useState<LiveClassRow[]>([]);
  const [allAttendance, setAllAttendance] = useState<AttendanceLogRow[]>([]);
  const [adminRoster, setAdminRoster] = useState<AdminRosterRow[]>([]);
  const [allBookings, setAllBookings] = useState<AdminBookingRow[]>([]);
  const [adminSlots, setAdminSlots] = useState<AdminSlotRow[]>([]);
  const [adminTeachers, setAdminTeachers] = useState<AdminTeacherRow[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogRow[]>([]);
  const [liveOrders, setLiveOrders] = useState<AdminOrderRow[]>([]);
  const [liveEnquiries, setLiveEnquiries] = useState<AdminEnquiryRow[]>([]);
  const [liveDoubts, setLiveDoubts] = useState<AdminDoubtRow[]>([]);
  const [adminHomework, setAdminHomework] = useState<
    Array<{ id: string; subject: string; title: string; dueDate: string; questionsCount: number; classLevel?: number; batchNo?: string; resourceUrl?: string }>
  >([]);
  const [adminNotes, setAdminNotes] = useState<
    Array<{ id: string; title: string; subject: string; classLevel: number; batchNo: string; pages: string; format: string; resourceUrl?: string }>
  >([]);
  const [adminAnnouncements, setAdminAnnouncements] = useState<
    Array<{ id: string; title: string; message: string; category: string; classLevel: number; batchNo: string; actionLabel?: string; actionUrl?: string }>
  >([]);

  // Portal Uploads & Links Forms
  const [noteTitle, setNoteTitle] = useState('');
  const [noteSubject, setNoteSubject] = useState('Mathematics');
  const [noteClassLevel, setNoteClassLevel] = useState(10);
  const [noteBatchNo, setNoteBatchNo] = useState('All Batches');
  const [notePages, setNotePages] = useState('15 Pages');
  const [noteUrl, setNoteUrl] = useState('');

  const [hwTitle, setHwTitle] = useState('');
  const [hwSubject, setHwSubject] = useState('Mathematics');
  const [hwClassLevel, setHwClassLevel] = useState(10);
  const [hwBatchNo, setHwBatchNo] = useState('All Batches');
  const [hwDueDate, setHwDueDate] = useState('Tomorrow, 5:00 PM');
  const [hwQuestions, setHwQuestions] = useState(10);
  const [hwUrl, setHwUrl] = useState('');

  const [annTitle, setAnnTitle] = useState('');
  const [annCategory, setAnnCategory] = useState<'Notice' | 'Test Alert' | 'Schedule' | 'Resource Link'>('Notice');
  const [annClassLevel, setAnnClassLevel] = useState(0);
  const [annBatchNo, setAnnBatchNo] = useState('All Batches');
  const [annMessage, setAnnMessage] = useState('');
  const [annActionLabel, setAnnActionLabel] = useState('');
  const [annActionUrl, setAnnActionUrl] = useState('');
  const [contentMsg, setContentMsg] = useState('');

  // Meet Link Uploader Form
  const [meetClassLevel, setMeetClassLevel] = useState(10);
  const [meetBoard, setMeetBoard] = useState('CBSE');
  const [meetBatchNo, setMeetBatchNo] = useState('Batch A1');
  const [meetDay, setMeetDay] = useState('Today');
  const [meetSubject, setMeetSubject] = useState('Mathematics');
  const [meetTopic, setMeetTopic] = useState('');
  const [meetStartTime, setMeetStartTime] = useState('05:30 PM');
  const [meetEndTime, setMeetEndTime] = useState('07:00 PM');
  const [meetUrl, setMeetUrl] = useState('https://meet.google.com/');
  const [meetIsLive, setMeetIsLive] = useState(true);
  const [savingMeet, setSavingMeet] = useState(false);
  const [meetSavedMsg, setMeetSavedMsg] = useState('');

  // Slot & Teacher Forms
  const [slotCourseId, setSlotCourseId] = useState('12');
  const [slotTeacherId, setSlotTeacherId] = useState('t-1');
  const [slotDate, setSlotDate] = useState('');
  const [slotStartTime, setSlotStartTime] = useState('18:00');
  const [slotEndTime, setSlotEndTime] = useState('19:00');
  const [slotCapacity, setSlotCapacity] = useState(1);
  const [slotFreeDemo, setSlotFreeDemo] = useState(true);
  const [slotPrice, setSlotPrice] = useState(299);
  const [slotMsg, setSlotMsg] = useState('');

  const [teacherName, setTeacherName] = useState('');
  const [teacherEmail, setTeacherEmail] = useState('');
  const [teacherPhone, setTeacherPhone] = useState('');
  const [teacherSubjects, setTeacherSubjects] = useState('Maths, Science');

  // Doubt solution editor
  const [editingDoubtId, setEditingDoubtId] = useState<string | null>(null);
  const [solutionDraft, setSolutionDraft] = useState('');
  const [savingSolution, setSavingSolution] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/dashboard', { cache: 'no-store' });
      if (!res.ok) {
        if (res.status === 401) setAuthenticated(false);
        return;
      }
      const data = (await res.json()) as {
        liveClasses?: LiveClassRow[];
        allAttendance?: AttendanceLogRow[];
        adminRoster?: AdminRosterRow[];
        allBookings?: AdminBookingRow[];
        slots?: AdminSlotRow[];
        teachers?: AdminTeacherRow[];
        emailLogs?: EmailLogRow[];
        recentOrders?: AdminOrderRow[];
        recentEnquiries?: AdminEnquiryRow[];
        doubts?: AdminDoubtRow[];
        homework?: Array<{ id: string; subject: string; title: string; dueDate: string; questionsCount: number; classLevel?: number; batchNo?: string; resourceUrl?: string }>;
        studyNotes?: Array<{ id: string; title: string; subject: string; classLevel: number; batchNo: string; pages: string; format: string; resourceUrl?: string }>;
        announcements?: Array<{ id: string; title: string; message: string; category: string; classLevel: number; batchNo: string; actionLabel?: string; actionUrl?: string }>;
      };
      if (data.liveClasses) setLiveClasses(data.liveClasses);
      if (data.allAttendance) setAllAttendance(data.allAttendance);
      if (data.adminRoster) setAdminRoster(data.adminRoster);
      if (data.allBookings) setAllBookings(data.allBookings);
      if (data.slots) setAdminSlots(data.slots);
      if (data.teachers) setAdminTeachers(data.teachers);
      if (data.emailLogs) setEmailLogs(data.emailLogs);
      if (data.recentOrders) setLiveOrders(data.recentOrders);
      if (data.recentEnquiries) setLiveEnquiries(data.recentEnquiries);
      if (data.doubts) setLiveDoubts(data.doubts);
      if (data.homework) setAdminHomework(data.homework);
      if (data.studyNotes) setAdminNotes(data.studyNotes);
      if (data.announcements) setAdminAnnouncements(data.announcements);
    } catch {
      // Ignore network hiccup
    }
  }, []);

  const checkAdminSession = useCallback(async () => {
    setCheckingAuth(true);
    try {
      const res = await fetch('/api/admin/auth', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as {
          authenticated?: boolean;
          configured?: boolean;
          source?: 'env' | 'db' | 'none';
          admin?: { username: string } | null;
        };
        setConfigured(Boolean(data.configured));
        setAuthSource(data.source || 'none');
        if (data.authenticated && data.admin) {
          setAuthenticated(true);
          setAdminUsername(data.admin.username);
          setSecNewUser(data.admin.username);
          await loadDashboard();
        } else {
          setAuthenticated(false);
        }
      }
    } finally {
      setCheckingAuth(false);
    }
  }, [loadDashboard]);

  useEffect(() => {
    setSlotDate((prev) => prev || new Date(Date.now() + 86400000).toISOString().slice(0, 10));
    checkAdminSession();
  }, [checkAdminSession]);

  const handleSetupAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (usernameInput.trim().length < 3) {
      setAuthError('Username must be at least 3 characters.');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'setup',
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        admin?: { username: string };
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Could not configure owner admin.');
        return;
      }
      setConfigured(true);
      setAuthenticated(true);
      setAdminUsername(data.admin?.username || usernameInput.trim());
      setPasswordInput('');
      setConfirmPasswordInput('');
      await loadDashboard();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'login',
          username: usernameInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        admin?: { username: string };
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setAuthError(data.error || 'Invalid admin username or password.');
        return;
      }
      setAuthenticated(true);
      setAdminUsername(data.admin?.username || usernameInput.trim());
      setPasswordInput('');
      await loadDashboard();
    } finally {
      setAuthBusy(false);
    }
  };

  const handleAdminLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setAuthenticated(false);
    setAdminUsername('');
  };

  const handleChangeCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    setSecMsg('');
    setSecErr('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'change_credentials',
        currentPassword: secCurrentPass,
        newUsername: secNewUser.trim(),
        newPassword: secNewPass || undefined,
      }),
    });
    const data = (await res.json()) as {
      ok?: boolean;
      admin?: { username: string };
      error?: string;
    };
    if (!res.ok || !data.ok) {
      setSecErr(data.error || 'Failed to update admin credentials.');
      return;
    }
    setAdminUsername(data.admin?.username || secNewUser);
    setSecCurrentPass('');
    setSecNewPass('');
    setSecMsg('Owner admin credentials updated securely!');
  };

  // Console mutation handlers
  const handlePublishMeetLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meetUrl.trim().startsWith('http')) return;
    setSavingMeet(true);
    try {
      const res = await fetch('/api/live-classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classLevel: meetClassLevel,
          board: meetBoard,
          batchNo: meetBatchNo,
          dayOfWeek: meetDay,
          subject: meetSubject,
          topic: meetTopic.trim() || `${meetSubject} Live Class`,
          startTime: meetStartTime,
          endTime: meetEndTime,
          meetLink: meetUrl.trim(),
          isLive: meetIsLive,
        }),
      });
      if (res.ok) {
        setMeetTopic('');
        setMeetSavedMsg(
          `Google Meet link pushed to Student Portal for Class ${meetClassLevel} (${meetBatchNo})!`
        );
        setTimeout(() => setMeetSavedMsg(''), 5000);
        await loadDashboard();
      }
    } finally {
      setSavingMeet(false);
    }
  };

  const handleToggleLiveStatus = async (cls: LiveClassRow) => {
    const res = await fetch('/api/live-classes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cls.id, isLive: !cls.isLive }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleDeleteLiveClass = async (id: string) => {
    const res = await fetch(`/api/live-classes?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    if (res.ok) await loadDashboard();
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSlotMsg('');
    const res = await fetch('/api/admin/slots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        courseId: slotCourseId,
        teacherId: slotTeacherId,
        date: slotDate,
        startTime: slotStartTime,
        endTime: slotEndTime,
        maxCapacity: slotCapacity,
        isFreeDemo: slotFreeDemo,
        price: slotFreeDemo ? 0 : slotPrice,
      }),
    });
    if (res.ok) {
      setSlotMsg('New bookable slot added and live on /book-class!');
      await loadDashboard();
    }
  };

  const handleDeleteSlot = async (id: string) => {
    await fetch(`/api/admin/slots?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadDashboard();
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherName.trim() || !teacherEmail.trim()) return;
    const res = await fetch('/api/admin/teachers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: teacherName.trim(),
        email: teacherEmail.trim(),
        phone: teacherPhone.trim() || '8285568840',
        subjects: teacherSubjects.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    if (res.ok) {
      setTeacherName('');
      setTeacherEmail('');
      setTeacherPhone('');
      await loadDashboard();
    }
  };

  const handleDeleteTeacher = async (id: string) => {
    await fetch(`/api/admin/teachers?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    await loadDashboard();
  };

  const handleAdminCancelBooking = async (bookingId: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, { method: 'DELETE' });
    if (res.ok) await loadDashboard();
  };

  const handleAdminVerifyWebhook = async (order: AdminOrderRow) => {
    const res = await fetch('/api/payments/confirm-test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: order.id,
        utr: order.utr || `ADM-${Date.now().toString().slice(-6)}`,
      }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleUpdateEnquiryStatus = async (
    enquiryId: string,
    status: 'new' | 'contacted' | 'enrolled' | 'closed'
  ) => {
    const res = await fetch(`/api/enquiries/${enquiryId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) await loadDashboard();
  };

  const handleSaveDoubtSolution = async (doubtId: string) => {
    if (!solutionDraft.trim()) return;
    setSavingSolution(true);
    try {
      const res = await fetch(`/api/doubts/${doubtId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          solution: solutionDraft.trim(),
          answeredBy: 'V.S. Sir',
          status: 'answered',
        }),
      });
      if (res.ok) {
        setEditingDoubtId(null);
        setSolutionDraft('');
        await loadDashboard();
      }
    } finally {
      setSavingSolution(false);
    }
  };

  const handlePublishPortalContent = async (
    kind: 'note' | 'homework' | 'announcement',
    e: React.FormEvent
  ) => {
    e.preventDefault();
    setContentMsg('');
    const payload =
      kind === 'note'
        ? {
            kind,
            title: noteTitle,
            subject: noteSubject,
            classLevel: noteClassLevel,
            batchNo: noteBatchNo,
            pages: notePages,
            resourceUrl: noteUrl,
          }
        : kind === 'homework'
        ? {
            kind,
            title: hwTitle,
            subject: hwSubject,
            classLevel: hwClassLevel,
            batchNo: hwBatchNo,
            dueDate: hwDueDate,
            questionsCount: hwQuestions,
            resourceUrl: hwUrl,
          }
        : {
            kind,
            title: annTitle,
            category: annCategory,
            classLevel: annClassLevel,
            batchNo: annBatchNo,
            message: annMessage,
            actionLabel: annActionLabel,
            actionUrl: annActionUrl,
          };

    const res = await fetch('/api/admin/content', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      if (kind === 'note') {
        setNoteTitle('');
        setNoteUrl('');
      } else if (kind === 'homework') {
        setHwTitle('');
        setHwUrl('');
      } else {
        setAnnTitle('');
        setAnnMessage('');
        setAnnActionLabel('');
        setAnnActionUrl('');
      }
      setContentMsg('Published live to Student Portal!');
      await loadDashboard();
    }
  };

  const handleDeletePortalContent = async (
    kind: 'note' | 'homework' | 'announcement',
    id: string
  ) => {
    const res = await fetch(
      `/api/admin/content?kind=${encodeURIComponent(kind)}&id=${encodeURIComponent(id)}`,
      { method: 'DELETE' }
    );
    if (res.ok) await loadDashboard();
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
        onSelectBatchQuick={() => {
          window.location.href = '/courses';
        }}
      />

      <section className="flex-1 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {checkingAuth ? (
          <div className="py-20 flex items-center justify-center gap-2 text-sm font-semibold text-[#7D6456]">
            <Loader2 className="w-4 h-4 animate-spin text-[#C8521A]" />
            <span>Verifying owner admin authorization...</span>
          </div>
        ) : !authenticated ? (
          <div className="max-w-md mx-auto bg-white rounded-3xl p-8 border border-[#E8E0D2] shadow-xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-20 h-20 rounded-2xl bg-white border border-[#E4D7C4] p-1.5 mx-auto shadow-sm flex items-center justify-center">
                <img
                  src={SITE_CONFIG.logoImage}
                  alt="VS Educare Official Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FCEFDF] border border-[#F2DECD] text-[10px] font-black uppercase tracking-wider text-[#C8521A]">
                <Lock className="w-3 h-3" /> Private Owner Access Only
              </span>
              <h1 className="text-2xl font-serif-heading text-[#2D1C12]">
                {configured ? 'Owner Admin Sign In' : 'Create Owner Admin Login'}
              </h1>
              <p className="text-xs text-[#7D6456]">
                {configured
                  ? 'Enter your private administrator username and password to manage classes, slots, bookings, and fees.'
                  : 'First-time setup: choose your private admin username and password. Visitors and students cannot access this page.'}
              </p>
            </div>

            <form
              onSubmit={configured ? handleLoginAdmin : handleSetupAdmin}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Admin Username *
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="Enter owner username"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Admin Password *
                </label>
                <input
                  type="password"
                  required
                  autoComplete={configured ? 'current-password' : 'new-password'}
                  placeholder="Enter private password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                />
              </div>

              {!configured && (
                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Confirm Admin Password *
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>
              )}

              {authError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full py-3.5 bg-[#2D1C12] hover:bg-[#C8521A] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition cursor-pointer flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {authBusy
                    ? 'Verifying...'
                    : configured
                    ? 'Unlock Owner Admin Portal'
                    : 'Save Credentials & Open Admin Portal'}
                </span>
              </button>
            </form>
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F2ECE1] pb-5">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-white border border-[#E4D7C4] p-1 shrink-0">
                  <img
                    src={SITE_CONFIG.logoImage}
                    alt="VS Educare"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-xl sm:text-2xl font-serif-heading text-[#2D1C12]">
                      VS Educare Owner Console
                    </h1>
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#EAF4EE] text-[#18573B] border border-[#C6E0D1]">
                      Admin: {adminUsername}
                    </span>
                  </div>
                  <p className="text-xs text-[#7D6456]">
                    Restricted owner workspace — Manage Google Meet batches, bookings, slots, teachers, students &amp; fees
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAdminLogout}
                className="px-4 py-2.5 rounded-xl bg-[#FAF7F2] hover:bg-red-50 border border-[#E8E0D2] text-[#2D1C12] hover:text-red-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start"
              >
                <LogOut className="w-4 h-4" />
                <span>Admin Logout</span>
              </button>
            </div>

            {/* Admin Navigation Tabs */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: 'meet', label: `Live Meet & Batches (${liveClasses.length})` },
                { id: 'content', label: `Portal Uploads & Links (${adminNotes.length + adminHomework.length + adminAnnouncements.length})` },
                { id: 'bookings', label: `Class Bookings (${allBookings.length})` },
                { id: 'slots', label: `Slots & Teachers (${adminSlots.length})` },
                { id: 'attendance', label: `Attendance Logs (${allAttendance.length})` },
                { id: 'roster', label: `Enrolled Students (${adminRoster.length})` },
                { id: 'orders', label: `Orders & Invoices (${liveOrders.length})` },
                { id: 'enquiries', label: `Enquiries (${liveEnquiries.length})` },
                { id: 'doubts', label: `Doubt Manager (${liveDoubts.length})` },
                { id: 'security', label: 'Admin Security' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#2D1C12] text-white'
                      : 'bg-[#FAF7F2] text-[#5A3F31] border border-[#E8E0D2] hover:border-[#C8521A]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab: Live Meet & Batches */}
            {activeTab === 'meet' && (
              <div className="space-y-6">
                <form
                  onSubmit={handlePublishMeetLink}
                  className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#E8E0D2] space-y-4"
                >
                  <h3 className="text-sm font-bold text-[#2D1C12] flex items-center gap-2">
                    <Video className="w-4 h-4 text-[#C8521A]" />
                    <span>Upload Google Meet Link for Class &amp; Batch</span>
                  </h3>
                  {meetSavedMsg && (
                    <div className="p-3 rounded-xl bg-[#EAF4EE] border border-[#C6E0D1] text-[#18573B] text-xs font-bold">
                      ✓ {meetSavedMsg}
                    </div>
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <select
                      value={meetClassLevel}
                      onChange={(e) => {
                        const nextClass = Number(e.target.value);
                        setMeetClassLevel(nextClass);
                        if (nextClass >= 11) setMeetSubject('Mathematics');
                      }}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                        <option key={c} value={c}>Class {c}</option>
                      ))}
                    </select>
                    <select
                      value={meetBoard}
                      onChange={(e) => setMeetBoard(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE</option>
                      <option value="International">International</option>
                    </select>
                    <select
                      value={meetBatchNo}
                      onChange={(e) => setMeetBatchNo(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      <option value="Batch A1">Batch A1</option>
                      <option value="Batch A2">Batch A2</option>
                      <option value="Batch B1">Batch B1</option>
                      <option value="All Batches">All Batches</option>
                    </select>
                    <select
                      value={meetDay}
                      onChange={(e) => setMeetDay(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      <option value="Today">Today</option>
                      <option value="Monday">Monday</option>
                      <option value="Tuesday">Tuesday</option>
                      <option value="Wednesday">Wednesday</option>
                      <option value="Thursday">Thursday</option>
                      <option value="Friday">Friday</option>
                      <option value="Saturday">Saturday</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                    <select
                      value={meetSubject}
                      onChange={(e) => setMeetSubject(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      <option value="Mathematics">Mathematics</option>
                      {meetClassLevel < 11 && (
                        <>
                          <option value="Science">Science</option>
                          <option value="Social Science">Social Science</option>
                        </>
                      )}
                    </select>
                    <input
                      type="text"
                      placeholder="Topic (e.g. Quadratic Equations)"
                      value={meetTopic}
                      onChange={(e) => setMeetTopic(e.target.value)}
                      className="sm:col-span-2 bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={meetStartTime}
                        onChange={(e) => setMeetStartTime(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2 font-semibold text-[#2D1C12]"
                      />
                      <input
                        type="text"
                        value={meetEndTime}
                        onChange={(e) => setMeetEndTime(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2 font-semibold text-[#2D1C12]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs">
                    <input
                      type="url"
                      required
                      value={meetUrl}
                      onChange={(e) => setMeetUrl(e.target.value)}
                      placeholder="https://meet.google.com/xxx-yyyy-zzz"
                      className="sm:col-span-6 bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-mono text-[#2D1C12]"
                    />
                    <label className="sm:col-span-3 flex items-center gap-2 bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-bold text-[#18573B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={meetIsLive}
                        onChange={(e) => setMeetIsLive(e.target.checked)}
                      />
                      <span>Meeting is Live Now</span>
                    </label>
                    <button
                      type="submit"
                      disabled={savingMeet}
                      className="sm:col-span-3 py-2.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{savingMeet ? 'Saving...' : 'Publish Meet Link'}</span>
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {liveClasses.map((cls) => (
                    <div
                      key={cls.id}
                      className={`p-4 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        cls.isLive ? 'bg-[#F5FAF7] border-[#1F6E4A]/40' : 'bg-white border-[#E8E0D2]'
                      }`}
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-[#C8521A] bg-[#FCEFDF] px-2.5 py-0.5 rounded-full">
                            Class {cls.classLevel} {cls.board} · {cls.batchNo}
                          </span>
                          <span className="font-semibold text-[#5A3F31]">
                            {cls.dayOfWeek} · {cls.startTime} – {cls.endTime}
                          </span>
                          {cls.isLive && (
                            <span className="font-black text-[#18573B] bg-[#EAF4EE] px-2 py-0.5 rounded-full">
                              LIVE
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-sm text-[#2D1C12]">
                          {cls.subject}: {cls.topic}
                        </div>
                        <div className="font-mono text-[11px] text-[#1F6E4A]">{cls.meetLink}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleLiveStatus(cls)}
                          className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                            cls.isLive ? 'bg-[#2D1C12] text-white' : 'bg-[#1F6E4A] text-white'
                          }`}
                        >
                          {cls.isLive ? 'End Live' : 'Go Live Now'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteLiveClass(cls.id)}
                          className="p-2 rounded-xl bg-[#FAF7F2] hover:bg-red-50 text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab: Class Bookings */}
            {activeTab === 'bookings' && (
              <div className="space-y-6">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                        <th className="py-3 px-4 font-bold">Booking Code</th>
                        <th className="py-3 px-4 font-bold">Student &amp; Parent Phone</th>
                        <th className="py-3 px-4 font-bold">Course &amp; Mentor</th>
                        <th className="py-3 px-4 font-bold">Date / Time</th>
                        <th className="py-3 px-4 font-bold">Status &amp; Emails</th>
                        <th className="py-3 px-4 font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F2ECE1]">
                      {allBookings.map((b) => (
                        <tr key={b.id} className="hover:bg-[#FAF7F2]">
                          <td className="py-3 px-4 font-mono font-bold text-[#C8521A]">
                            {b.bookingCode}
                            <span className="block text-[10px] text-[#7D6456] font-sans">
                              {b.isFreeDemo ? 'Free Demo' : `₹${b.price}`}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-bold text-[#2D1C12]">
                            {b.studentName}
                            <span className="block text-[10px] font-normal text-[#7D6456]">
                              S: {b.studentPhone} • P: {b.parentPhone}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-[#5A3F31]">
                            {b.courseTitle}
                            <span className="block text-[10px] text-[#7D6456]">{b.teacherName}</span>
                          </td>
                          <td className="py-3 px-4 text-[#2D1C12] font-semibold">
                            {b.date}
                            <span className="block text-[10px] text-[#7D6456] font-normal">
                              {b.displayTime}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#EAF4EE] text-[#18573B]">
                              {b.status}
                            </span>
                            <span className="block text-[10px] text-[#7D6456] mt-1">
                              {b.emailSentToStudent && b.emailSentToParent ? 'Email Student+Parent ✓' : 'Pending'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {b.status !== 'cancelled' && (
                              <button
                                type="button"
                                onClick={() => handleAdminCancelBooking(b.id)}
                                className="px-2.5 py-1 rounded-lg bg-white border border-red-200 text-red-700 text-[10px] font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {emailLogs.length > 0 && (
                  <div className="bg-[#FAF7F2] rounded-2xl p-4 border border-[#E8E0D2] space-y-2">
                    <h4 className="text-xs font-bold text-[#2D1C12] flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#1F6E4A]" />
                      <span>Email Outbox ({emailLogs.length})</span>
                    </h4>
                    <div className="space-y-1.5 max-h-40 overflow-y-auto text-[11px]">
                      {emailLogs.slice(0, 8).map((m) => (
                        <div key={m.id} className="bg-white p-2.5 rounded-xl border border-[#E8E0D2] flex justify-between">
                          <span><strong>{m.subject}</strong> — To ({m.recipientRole}): {m.to}</span>
                          <span className="text-[#18573B] font-bold uppercase">{m.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Tab: Slots & Teachers */}
            {activeTab === 'slots' && (
              <div className="space-y-8">
                <form
                  onSubmit={handleAddSlot}
                  className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#E8E0D2] space-y-4 text-xs"
                >
                  <h3 className="text-sm font-bold text-[#2D1C12] flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#C8521A]" />
                    <span>Create Bookable Class Slot</span>
                  </h3>
                  {slotMsg && (
                    <div className="p-3 rounded-xl bg-[#EAF4EE] border border-[#C6E0D1] text-[#18573B] font-bold">
                      ✓ {slotMsg}
                    </div>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={slotCourseId}
                      onChange={(e) => setSlotCourseId(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      {COURSE_CATALOG.map((c) => (
                        <option key={c.id} value={c.id}>{c.title}</option>
                      ))}
                    </select>
                    <select
                      value={slotTeacherId}
                      onChange={(e) => setSlotTeacherId(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    >
                      {adminTeachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                    <input
                      type="date"
                      required
                      value={slotDate}
                      onChange={(e) => setSlotDate(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-center">
                    <input
                      type="time"
                      required
                      value={slotStartTime}
                      onChange={(e) => setSlotStartTime(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <input
                      type="time"
                      required
                      value={slotEndTime}
                      onChange={(e) => setSlotEndTime(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={slotCapacity}
                      onChange={(e) => setSlotCapacity(Number(e.target.value))}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <label className="flex items-center gap-2 bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-bold text-[#18573B] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={slotFreeDemo}
                        onChange={(e) => setSlotFreeDemo(e.target.checked)}
                      />
                      <span>Free Demo</span>
                    </label>
                    {!slotFreeDemo && (
                      <input
                        type="number"
                        min={50}
                        value={slotPrice}
                        onChange={(e) => setSlotPrice(Number(e.target.value))}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                      />
                    )}
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-[#C8521A] text-white font-bold rounded-xl cursor-pointer"
                  >
                    + Add Class Slot
                  </button>
                </form>

                <div className="space-y-2">
                  {adminSlots.map((s) => (
                    <div
                      key={s.id}
                      className="p-3.5 rounded-2xl border border-[#E8E0D2] bg-white flex justify-between items-center text-xs"
                    >
                      <div>
                        <strong className="text-[#2D1C12]">{s.courseTitle}</strong>
                        <span className="block text-[#7D6456]">
                          {s.date} • {s.displayTime} • {s.teacherName} • {s.remainingSeats}/{s.maxCapacity} seats • {s.isFreeDemo ? 'Free Demo' : `₹${s.price}`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlot(s.id)}
                        className="p-2 text-red-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                <form
                  onSubmit={handleAddTeacher}
                  className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#E8E0D2] space-y-4 text-xs"
                >
                  <h3 className="text-sm font-bold text-[#2D1C12] flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#C8521A]" />
                    <span>Manage Teachers ({adminTeachers.length})</span>
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Teacher Name"
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email"
                      value={teacherEmail}
                      onChange={(e) => setTeacherEmail(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <input
                      type="tel"
                      placeholder="Phone"
                      value={teacherPhone}
                      onChange={(e) => setTeacherPhone(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                    <input
                      type="text"
                      placeholder="Subjects"
                      value={teacherSubjects}
                      onChange={(e) => setTeacherSubjects(e.target.value)}
                      className="bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 font-semibold text-[#2D1C12]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#2D1C12] text-white font-bold rounded-xl cursor-pointer"
                  >
                    + Add Teacher
                  </button>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    {adminTeachers.map((t) => (
                      <div key={t.id} className="p-3 bg-white rounded-xl border border-[#E8E0D2] flex justify-between">
                        <div>
                          <strong className="block text-[#2D1C12]">{t.name}</strong>
                          <span className="text-[11px] text-[#7D6456] block">{t.subjects.join(', ')}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteTeacher(t.id)}
                          className="text-red-500 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </form>
              </div>
            )}

            {/* Tab: Attendance Logs */}
            {activeTab === 'attendance' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                      <th className="py-3 px-4 font-bold">Student</th>
                      <th className="py-3 px-4 font-bold">Batch &amp; Subject</th>
                      <th className="py-3 px-4 font-bold">Join Time</th>
                      <th className="py-3 px-4 font-bold">Leave Time</th>
                      <th className="py-3 px-4 font-bold">Duration</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1]">
                    {allAttendance.map((log) => (
                      <tr key={log.id} className="hover:bg-[#FAF7F2]">
                        <td className="py-3 px-4 font-bold text-[#2D1C12]">
                          {log.studentName}
                          <span className="block text-[10px] font-mono text-[#7D6456]">
                            {log.studentUserId} • {log.studentPhone}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#5A3F31]">
                          {log.subject} ({log.batchNo})
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-[#1F6E4A]">
                          {log.joinedTimeDisplay}
                        </td>
                        <td className="py-3 px-4 font-mono text-[#5A3F31]">
                          {log.leftTimeDisplay || 'In Meeting'}
                        </td>
                        <td className="py-3 px-4 text-[#7D6456]">
                          {log.durationMinutes ? `${log.durationMinutes} mins` : 'Active'}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#18573B]">{log.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab: Enrolled Students */}
            {activeTab === 'roster' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                      <th className="py-3 px-4 font-bold">Student ID</th>
                      <th className="py-3 px-4 font-bold">Student &amp; Phone</th>
                      <th className="py-3 px-4 font-bold">Parent Phone</th>
                      <th className="py-3 px-4 font-bold">Class &amp; Batch</th>
                      <th className="py-3 px-4 font-bold">Course Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1]">
                    {adminRoster.map((r, i) => (
                      <tr key={i} className="hover:bg-[#FAF7F2]">
                        <td className="py-3 px-4 font-mono font-bold text-[#C8521A]">{r.userId}</td>
                        <td className="py-3 px-4 font-bold text-[#2D1C12]">
                          {r.name}
                          <span className="block text-[10px] font-normal text-[#7D6456]">{r.phone}</span>
                        </td>
                        <td className="py-3 px-4 font-mono text-[#5A3F31]">{r.parentPhone}</td>
                        <td className="py-3 px-4 text-[#5A3F31]">{r.class}</td>
                        <td className="py-3 px-4 font-bold text-[#18573B]">{r.fee}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab: Orders & Invoices */}
            {activeTab === 'orders' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                      <th className="py-3 px-4 font-bold">Invoice / Ref</th>
                      <th className="py-3 px-4 font-bold">Student &amp; Parent Phone</th>
                      <th className="py-3 px-4 font-bold">Item</th>
                      <th className="py-3 px-4 font-bold">Webhook / UTR</th>
                      <th className="py-3 px-4 font-bold">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1]">
                    {liveOrders.map((ord) => (
                      <tr key={ord.id} className="hover:bg-[#FAF7F2]">
                        <td className="py-3 px-4 font-mono font-bold text-[#C8521A]">
                          {ord.invoiceNumber || ord.orderReference}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#2D1C12]">
                          {ord.customerName}
                          <span className="block text-[10px] font-normal text-[#7D6456]">
                            S: {ord.customerPhone}{ord.parentPhone ? ` • P: ${ord.parentPhone}` : ''}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-[#5A3F31]">{ord.title}</td>
                        <td className="py-3 px-4 text-[11px]">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold mr-2 ${
                              ord.webhookVerified
                                ? 'bg-[#EAF4EE] text-[#18573B]'
                                : 'bg-[#FDF3E3] text-[#B87314]'
                            }`}
                          >
                            {ord.webhookVerified ? 'Webhook Verified' : ord.paymentStatus}
                          </span>
                          <span className="font-mono text-[#7D6456]">{ord.utr || '—'}</span>
                          {!ord.webhookVerified && (
                            <button
                              type="button"
                              onClick={() => handleAdminVerifyWebhook(ord)}
                              className="ml-2 px-2 py-0.5 rounded bg-[#1F6E4A] text-white text-[10px] font-bold cursor-pointer"
                            >
                              Verify Webhook
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-4 font-bold text-[#1F6E4A]">₹{ord.totalAmount}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab: Enquiries */}
            {activeTab === 'enquiries' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E8E0D2] text-[#7D6456]">
                      <th className="py-3 px-4 font-bold">Student</th>
                      <th className="py-3 px-4 font-bold">Class</th>
                      <th className="py-3 px-4 font-bold">Message</th>
                      <th className="py-3 px-4 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F2ECE1]">
                    {liveEnquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td className="py-3 px-4 font-bold text-[#2D1C12]">
                          {enq.studentName}
                          <span className="block text-[10px] font-normal text-[#7D6456]">{enq.phone}</span>
                        </td>
                        <td className="py-3 px-4">Class {enq.classLevel} · {enq.board}</td>
                        <td className="py-3 px-4">{enq.message || '—'}</td>
                        <td className="py-3 px-4">
                          <select
                            value={enq.status}
                            onChange={(e) =>
                              handleUpdateEnquiryStatus(enq.id, e.target.value as any)
                            }
                            className="px-2.5 py-1 rounded-full text-[10px] font-bold border bg-[#FAF7F2]"
                          >
                            <option value="new">new</option>
                            <option value="contacted">contacted</option>
                            <option value="enrolled">enrolled</option>
                            <option value="closed">closed</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Tab: Doubt Manager */}
            {activeTab === 'doubts' && (
              <div className="space-y-3">
                {liveDoubts.map((doubt) => (
                  <div key={doubt.id} className="p-4 rounded-2xl border border-[#E8E0D2] bg-[#FAF7F2] space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="font-bold text-[#C8521A]">
                        Class {doubt.classLevel} · {doubt.subject} · {doubt.topic}
                      </span>
                      <span className="text-[#7D6456]">{doubt.studentName}</span>
                    </div>
                    <p className="font-bold text-[#2D1C12]">{doubt.question}</p>
                    {editingDoubtId === doubt.id ? (
                      <div className="space-y-2">
                        <textarea
                          rows={3}
                          value={solutionDraft}
                          onChange={(e) => setSolutionDraft(e.target.value)}
                          className="w-full bg-white border border-[#E4D7C4] rounded-xl p-3"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveDoubtSolution(doubt.id)}
                          disabled={savingSolution}
                          className="px-4 py-2 bg-[#C8521A] text-white font-bold rounded-xl cursor-pointer"
                        >
                          Save Answer
                        </button>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center">
                        <p className="text-[#5A3F31]">{doubt.solution || 'Pending answer'}</p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDoubtId(doubt.id);
                            setSolutionDraft(doubt.solution || '');
                          }}
                          className="px-3 py-1 bg-white border border-[#E8E0D2] text-[#C8521A] font-bold rounded-xl cursor-pointer"
                        >
                          {doubt.solution ? 'Edit Answer' : 'Post Answer'}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Tab: Owner Security (Change Username / Password) */}
            {activeTab === 'content' && (
              <div className="space-y-6 text-xs">
                {contentMsg && (
                  <div className="p-3 rounded-xl bg-[#EAF4EE] border border-[#C6E0D1] text-[#18573B] font-bold">
                    ✓ {contentMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* 1. Upload Study Note / PDF Link */}
                  <form
                    onSubmit={(e) => handlePublishPortalContent('note', e)}
                    className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#E8E0D2] space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[#2D1C12]">Upload Study Note / PDF Link</h3>
                    <input
                      type="text"
                      required
                      placeholder="Note Title (e.g. Class 10 Trigonometry Sheet)"
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={noteSubject}
                        onChange={(e) => setNoteSubject(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      >
                        <option value="Mathematics">Mathematics</option>
                        {noteClassLevel < 11 && (
                          <>
                            <option value="Science">Science</option>
                            <option value="Social Science">Social Science</option>
                          </>
                        )}
                      </select>
                      <select
                        value={noteClassLevel}
                        onChange={(e) => {
                          const nextClass = Number(e.target.value);
                          setNoteClassLevel(nextClass);
                          if (nextClass >= 11) setNoteSubject('Mathematics');
                        }}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      >
                        <option value={0}>All Classes</option>
                        {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                          <option key={c} value={c}>Class {c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Batch (All Batches)"
                        value={noteBatchNo}
                        onChange={(e) => setNoteBatchNo(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      />
                      <input
                        type="text"
                        placeholder="Pages (e.g. 15 Pages)"
                        value={notePages}
                        onChange={(e) => setNotePages(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      />
                    </div>
                    <input
                      type="url"
                      placeholder="PDF / Google Drive / R2 Link (https://...)"
                      value={noteUrl}
                      onChange={(e) => setNoteUrl(e.target.value)}
                      className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold rounded-xl cursor-pointer"
                    >
                      Publish Note to Student Portal
                    </button>
                  </form>

                  {/* 2. Upload Homework & Worksheet Link */}
                  <form
                    onSubmit={(e) => handlePublishPortalContent('homework', e)}
                    className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#E8E0D2] space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[#2D1C12]">Upload Homework / Worksheet</h3>
                    <input
                      type="text"
                      required
                      placeholder="Homework Title (e.g. NCERT Ex 9.1 Q1-Q10)"
                      value={hwTitle}
                      onChange={(e) => setHwTitle(e.target.value)}
                      className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={hwSubject}
                        onChange={(e) => setHwSubject(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      >
                        <option value="Mathematics">Mathematics</option>
                        {hwClassLevel < 11 && (
                          <>
                            <option value="Science">Science</option>
                            <option value="Social Science">Social Science</option>
                          </>
                        )}
                      </select>
                      <select
                        value={hwClassLevel}
                        onChange={(e) => {
                          const nextClass = Number(e.target.value);
                          setHwClassLevel(nextClass);
                          if (nextClass >= 11) setHwSubject('Mathematics');
                        }}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      >
                        <option value={0}>All Classes</option>
                        {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                          <option key={c} value={c}>Class {c}</option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Due Date"
                        value={hwDueDate}
                        onChange={(e) => setHwDueDate(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      />
                      <input
                        type="number"
                        min={1}
                        placeholder="Questions"
                        value={hwQuestions}
                        onChange={(e) => setHwQuestions(Number(e.target.value))}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      />
                    </div>
                    <input
                      type="url"
                      placeholder="Optional Worksheet Link (https://...)"
                      value={hwUrl}
                      onChange={(e) => setHwUrl(e.target.value)}
                      className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                    />
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#2D1C12] hover:bg-[#432B1D] text-white font-bold rounded-xl cursor-pointer"
                    >
                      Publish Homework to Portal
                    </button>
                  </form>

                  {/* 3. Publish Batch Notice / Info Link */}
                  <form
                    onSubmit={(e) => handlePublishPortalContent('announcement', e)}
                    className="bg-[#FAF7F2] rounded-2xl p-5 border border-[#E8E0D2] space-y-3"
                  >
                    <h3 className="text-sm font-bold text-[#2D1C12]">Publish Batch Notice / Link</h3>
                    <input
                      type="text"
                      required
                      placeholder="Notice Title"
                      value={annTitle}
                      onChange={(e) => setAnnTitle(e.target.value)}
                      className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={annCategory}
                        onChange={(e) => setAnnCategory(e.target.value as 'Notice' | 'Test Alert' | 'Schedule' | 'Resource Link')}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      >
                        <option value="Notice">Notice</option>
                        <option value="Test Alert">Test Alert</option>
                        <option value="Schedule">Schedule</option>
                        <option value="Resource Link">Resource Link</option>
                      </select>
                      <select
                        value={annClassLevel}
                        onChange={(e) => setAnnClassLevel(Number(e.target.value))}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      >
                        <option value={0}>All Classes</option>
                        {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                          <option key={c} value={c}>Class {c}</option>
                        ))}
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      required
                      placeholder="Notice / update message for students..."
                      value={annMessage}
                      onChange={(e) => setAnnMessage(e.target.value)}
                      className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2 resize-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Button Label (optional)"
                        value={annActionLabel}
                        onChange={(e) => setAnnActionLabel(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      />
                      <input
                        type="url"
                        placeholder="Link URL (https://...)"
                        value={annActionUrl}
                        onChange={(e) => setAnnActionUrl(e.target.value)}
                        className="bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#1F6E4A] hover:bg-[#18573B] text-white font-bold rounded-xl cursor-pointer"
                    >
                      Publish Notice to Student Portal
                    </button>
                  </form>
                </div>

                {/* Live Published Items Lists */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <h4 className="font-bold text-[#2D1C12]">Published Notes ({adminNotes.length})</h4>
                    {adminNotes.map((n) => (
                      <div key={n.id} className="p-3 rounded-xl border border-[#E8E0D2] bg-white flex justify-between items-start gap-2">
                        <div>
                          <strong className="text-[#2D1C12] block">{n.title}</strong>
                          <span className="text-[11px] text-[#7D6456]">
                            {n.subject} • {n.classLevel === 0 ? 'All' : `Class ${n.classLevel}`}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePortalContent('note', n.id)}
                          className="text-red-600 hover:underline font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-[#2D1C12]">Published Homework ({adminHomework.length})</h4>
                    {adminHomework.map((h) => (
                      <div key={h.id} className="p-3 rounded-xl border border-[#E8E0D2] bg-white flex justify-between items-start gap-2">
                        <div>
                          <strong className="text-[#2D1C12] block">{h.title}</strong>
                          <span className="text-[11px] text-[#7D6456]">
                            {h.subject} • Due: {h.dueDate}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePortalContent('homework', h.id)}
                          className="text-red-600 hover:underline font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold text-[#2D1C12]">Published Notices ({adminAnnouncements.length})</h4>
                    {adminAnnouncements.map((a) => (
                      <div key={a.id} className="p-3 rounded-xl border border-[#E8E0D2] bg-white flex justify-between items-start gap-2">
                        <div>
                          <strong className="text-[#2D1C12] block">{a.title}</strong>
                          <span className="text-[11px] text-[#7D6456]">{a.category}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePortalContent('announcement', a.id)}
                          className="text-red-600 hover:underline font-bold cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Owner Security (Change Username / Password) */}
            {activeTab === 'security' && (
              <form
                onSubmit={handleChangeCredentials}
                className="max-w-lg bg-[#FAF7F2] rounded-2xl p-6 border border-[#E8E0D2] space-y-4 text-xs"
              >
                <h3 className="text-sm font-bold text-[#2D1C12] flex items-center gap-2">
                  <KeyRound className="w-4 h-4 text-[#C8521A]" />
                  <span>Owner Admin Credentials</span>
                </h3>
                {authSource === 'env' ? (
                  <p className="text-[#7D6456]">
                    Your admin credentials are managed securely by environment variables (`ADMIN_USERNAME` &amp; `ADMIN_PASSWORD`). Update them in `.env.local` or Cloudflare Dashboard secrets.
                  </p>
                ) : (
                  <>
                    {secMsg && (
                      <div className="p-3 rounded-xl bg-[#EAF4EE] text-[#18573B] font-bold">✓ {secMsg}</div>
                    )}
                    {secErr && (
                      <div className="p-3 rounded-xl bg-red-50 text-red-700 font-bold">{secErr}</div>
                    )}
                    <div>
                      <label className="block font-bold text-[#5A3F31] mb-1">Current Password *</label>
                      <input
                        type="password"
                        required
                        value={secCurrentPass}
                        onChange={(e) => setSecCurrentPass(e.target.value)}
                        className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#5A3F31] mb-1">Admin Username</label>
                      <input
                        type="text"
                        required
                        value={secNewUser}
                        onChange={(e) => setSecNewUser(e.target.value)}
                        className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-[#5A3F31] mb-1">
                        New Password (leave blank to keep current)
                      </label>
                      <input
                        type="password"
                        value={secNewPass}
                        onChange={(e) => setSecNewPass(e.target.value)}
                        className="w-full bg-white border border-[#E4D7C4] rounded-xl px-3 py-2"
                      />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#2D1C12] hover:bg-[#C8521A] text-white font-bold rounded-xl cursor-pointer"
                    >
                      Update Credentials
                    </button>
                  </>
                )}
              </form>
            )}
          </div>
        )}
      </section>

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}
