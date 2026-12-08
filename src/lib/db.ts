import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import { getServerSupabase } from './supabase';
import { hashPassword, verifyPasswordHash } from './auth-server';

export interface DbDoubt {
  id: string;
  studentName: string;
  studentEmail?: string;
  classLevel: number;
  subject: string;
  topic: string;
  question: string;
  status: 'answered' | 'pending';
  solution?: string;
  answeredBy?: string;
  answeredAt?: string;
  timestamp: string;
  createdAt: string;
}

export interface DbEnquiry {
  id: string;
  studentName: string;
  phone: string;
  email?: string;
  board: string;
  classLevel: number;
  subjects: string[];
  mode: 'online' | 'offline';
  message?: string;
  source: string;
  status: 'new' | 'contacted' | 'enrolled' | 'closed';
  createdAt: string;
}

export interface DbOrder {
  id: string;
  orderReference: string;
  invoiceNumber?: string;
  studentUserId?: string;
  batchNo?: string;
  courseId?: string;
  bookingId?: string;
  itemType: 'course' | 'notes' | 'class_booking';
  customerName: string;
  customerPhone: string;
  parentPhone?: string;
  customerEmail?: string;
  title: string;
  details: Record<string, unknown>;
  totalAmount: number;
  utr: string;
  paymentStatus: 'pending_payment' | 'awaiting_verification' | 'completed' | 'failed';
  courseUnlocked: boolean;
  webhookVerified: boolean;
  webhookEventId?: string;
  webhookVerifiedAt?: string;
  createdAt: string;
}

export interface DbStudent {
  userId: string; // e.g. VSE-1042
  studentName: string;
  phone: string;
  parentPhone?: string;
  parentEmail?: string;
  email?: string;
  classLevel: number;
  board: string;
  batchNo: string;
  subjects: string[];
  unlockedCourses?: string[];
  mode: 'online' | 'offline';
  invoiceNumber?: string;
  amountPaid?: number;
  profileCompleted?: boolean;
  createdAt: string;
}

export interface DbLiveClass {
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
  updatedAt: string;
}

export interface DbAttendanceRecord {
  id: string;
  studentUserId: string;
  studentName: string;
  studentPhone: string;
  classLevel: number;
  batchNo: string;
  subject: string;
  topic: string;
  date: string;
  joinedAt: string;
  joinedTimeDisplay: string;
  leftAt?: string;
  leftTimeDisplay?: string;
  durationMinutes?: number;
  status: 'Present' | 'In Class' | 'Absent';
}

export interface DbHomework {
  id: string;
  subject: string;
  title: string;
  dueDate: string;
  status: 'Pending' | 'Submitted' | 'Checked (Score: 19/20)';
  questionsCount: number;
  classLevel?: number; // 0 or omitted = All Classes
  batchNo?: string;
  resourceUrl?: string;
  submittedAt?: string;
}

export interface DbStudyNote {
  id: string;
  title: string;
  subject: string;
  classLevel: number; // 0 = All Classes
  batchNo: string;
  pages: string;
  format: string;
  resourceUrl?: string;
  createdAt: string;
}

export interface DbAnnouncement {
  id: string;
  title: string;
  message: string;
  category: 'Notice' | 'Test Alert' | 'Schedule' | 'Resource Link';
  classLevel: number; // 0 = All Classes
  batchNo: string;
  actionLabel?: string;
  actionUrl?: string;
  createdAt: string;
}

export interface DbOtpRecord {
  identifier: string;
  code: string;
  expiresAt: number;
}

export interface DbProfile {
  identifier: string;
  type: 'phone' | 'email' | 'google' | 'userid';
  userId?: string;
  name: string;
  phone?: string;
  parentPhone?: string;
  parentEmail?: string;
  role: 'student' | 'parent' | 'admin';
  studentName: string;
  studentClass: number;
  studentBoard: string;
  enrolledSubjects: string[];
  profileCompleted: boolean;
  updatedAt: string;
}

export interface DbTeacher {
  id: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[];
  boards: string[];
  bio: string;
  active: boolean;
  createdAt: string;
}

export interface DbClassSlot {
  id: string;
  courseId: string;
  courseTitle: string;
  board: string;
  classLevel: number;
  subject: string;
  teacherId: string;
  teacherName: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm 24h
  endTime: string; // HH:mm 24h
  displayTime: string;
  maxCapacity: number;
  isFreeDemo: boolean;
  price: number;
  meetLink: string;
  cutoffHours: number;
  active: boolean;
}

export interface DbClassBooking {
  id: string;
  bookingCode: string;
  slotId: string;
  courseId: string;
  courseTitle: string;
  teacherId: string;
  teacherName: string;
  date: string;
  startTime: string;
  endTime: string;
  displayTime: string;
  studentUserId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  parentPhone: string;
  parentEmail?: string;
  isFreeDemo: boolean;
  price: number;
  orderId?: string;
  status: 'pending_payment' | 'confirmed' | 'cancelled';
  meetLink: string;
  cutoffHours: number;
  emailSentToStudent: boolean;
  emailSentToParent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DbEmailLog {
  id: string;
  to: string;
  recipientRole: 'student' | 'parent' | 'admin';
  subject: string;
  bodyPreview: string;
  provider: 'resend' | 'outbox-log';
  status: 'sent' | 'logged';
  createdAt: string;
}

export interface DbAdminConfig {
  username: string;
  passwordHash: string;
  updatedAt: string;
}

interface LocalDatabase {
  doubts: DbDoubt[];
  enquiries: DbEnquiry[];
  orders: DbOrder[];
  homework: DbHomework[];
  studyNotes: DbStudyNote[];
  announcements: DbAnnouncement[];
  otps: DbOtpRecord[];
  profiles: DbProfile[];
  students: DbStudent[];
  liveClasses: DbLiveClass[];
  attendance: DbAttendanceRecord[];
  teachers: DbTeacher[];
  classSlots: DbClassSlot[];
  classBookings: DbClassBooking[];
  emailLogs: DbEmailLog[];
  adminConfig?: DbAdminConfig | null;
}

function futureDateStr(daysAhead: number): string {
  const d = new Date(Date.now() + daysAhead * 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

const INITIAL_DB: LocalDatabase = {
  doubts: [
    {
      id: 'd-1',
      studentName: 'Aarav Sharma',
      classLevel: 10,
      subject: 'Maths',
      topic: 'Trigonometric Identities',
      question:
        'How do I prove that (sin θ / (1 + cos θ)) + ((1 + cos θ) / sin θ) = 2 cosec θ without getting confused in the denominator?',
      status: 'answered',
      solution:
        'Step 1: Take LCM of denominators = (1 + cos θ)(sin θ).\nStep 2: Numerator becomes sin² θ + (1 + cos θ)² = sin² θ + 1 + 2cos θ + cos² θ.\nStep 3: Since sin² θ + cos² θ = 1, numerator = 1 + 1 + 2cos θ = 2(1 + cos θ).\nStep 4: Cancel (1 + cos θ) from numerator and denominator -> 2 / sin θ = 2 cosec θ. (Hence Proved)',
      answeredBy: 'V.S. Sir',
      answeredAt: '15 mins ago',
      timestamp: 'Today, 4:10 PM',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    {
      id: 'd-2',
      studentName: 'Diya Patel',
      classLevel: 10,
      subject: 'Science',
      topic: 'Chemical Reactions & Equations',
      question:
        'In the reaction MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂, which substance is oxidized and which is reduced?',
      status: 'answered',
      solution:
        'Analysis:\n• HCl loses Hydrogen to become Cl₂ -> HCl is oxidized.\n• MnO₂ loses Oxygen to form MnCl₂ -> MnO₂ is reduced.\nTherefore, Oxidizing agent = MnO₂, Reducing agent = HCl.',
      answeredBy: 'V.S. Sir',
      answeredAt: '45 mins ago',
      timestamp: 'Today, 2:30 PM',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: 'd-3',
      studentName: 'Kabir Verma',
      classLevel: 12,
      subject: 'Maths',
      topic: 'Definite Integrals',
      question:
        'What is the standard step to evaluate ∫ [0 to π/2] (√sin x / (√sin x + √cos x)) dx?',
      status: 'answered',
      solution:
        'Apply King Property: ∫ [0 to a] f(x) dx = ∫ [0 to a] f(a - x) dx.\nLet I = ∫ [0 to π/2] (√sin x / (√sin x + √cos x)) dx ... (1)\nUsing property with a = π/2: sin(π/2 - x) = cos x and cos(π/2 - x) = sin x.\nSo I = ∫ [0 to π/2] (√cos x / (√cos x + √sin x)) dx ... (2)\nAdding (1) and (2): 2I = ∫ [0 to π/2] 1 dx = [x] from 0 to π/2 = π/2.\nTherefore I = π/4.',
      answeredBy: 'V.S. Sir',
      answeredAt: '2 hours ago',
      timestamp: 'Today, 11:15 AM',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 7).toISOString(),
    },
    {
      id: 'd-4',
      studentName: 'Meera Sengupta',
      classLevel: 9,
      subject: 'Social Science',
      topic: 'French Revolution',
      question: 'Why was the subsistence crisis recurring frequently in Old Regime France?',
      status: 'answered',
      solution:
        'Three main catalysts:\n1. Rapid population surge from ~23 million (1715) to 28 million (1789) outpacing grain output.\n2. Inelastic grain production and price gouging of essential bread.\n3. Recurrent droughts and severe hailstorms destroying seasonal harvests while taxes on Third Estate rose.',
      answeredBy: 'VS Educare Faculty',
      answeredAt: 'Yesterday',
      timestamp: 'Yesterday, 6:00 PM',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
  ],
  enquiries: [
    {
      id: 'enq-1',
      studentName: 'Aarav Sharma',
      phone: '9876543210',
      board: 'CBSE',
      classLevel: 10,
      subjects: ['Maths', 'Science'],
      mode: 'online',
      message: 'Interested in Evening Batch A2',
      source: 'website',
      status: 'enrolled',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
  ],
  orders: [
    {
      id: 'ord-1',
      orderReference: 'REC-2026-NOV-8419',
      invoiceNumber: 'INV-2026-8419',
      studentUserId: 'VSE-1042',
      batchNo: 'Batch A1',
      courseId: '10',
      itemType: 'course',
      customerName: 'Aarav Sharma',
      customerPhone: '8285568840',
      parentPhone: '9876543211',
      customerEmail: 'aarav.sharma@gmail.com',
      title: 'CBSE · Class 10 (Maths + Science)',
      details: { board: 'CBSE', classLevel: 10, comboLabel: 'Maths + Science', batchNo: 'Batch A1' },
      totalAmount: 2120,
      utr: '431892014422',
      paymentStatus: 'completed',
      courseUnlocked: true,
      webhookVerified: true,
      webhookEventId: 'evt_seed_8419',
      webhookVerifiedAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    },
  ],
  homework: [
    {
      id: 'hw-1',
      subject: 'Mathematics',
      title: 'NCERT Ex 9.1 - Questions 1 to 8 Step-by-step',
      dueDate: 'Tomorrow, 5:00 PM',
      status: 'Pending',
      questionsCount: 8,
    },
    {
      id: 'hw-2',
      subject: 'Science (Physics)',
      title: 'Ray diagrams of Concave mirror: 6 Object positions',
      dueDate: 'Friday, 11:59 PM',
      status: 'Pending',
      questionsCount: 6,
    },
    {
      id: 'hw-3',
      subject: 'Mathematics',
      title: 'Trigonometry Formula Sheet & 10 Board PYQs',
      dueDate: 'Submitted 2 days ago',
      status: 'Checked (Score: 19/20)',
      questionsCount: 10,
    },
  ],
  otps: [],
  profiles: [],
  students: [
    {
      userId: 'VSE-1042',
      studentName: 'Aarav Sharma',
      phone: '8285568840',
      parentPhone: '9876543211',
      parentEmail: 'anita.sharma@gmail.com',
      email: 'aarav.sharma@gmail.com',
      classLevel: 10,
      board: 'CBSE',
      batchNo: 'Batch A1',
      subjects: ['Maths', 'Science'],
      unlockedCourses: ['10'],
      mode: 'online',
      invoiceNumber: 'INV-2026-8419',
      amountPaid: 2120,
      profileCompleted: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
      userId: 'VSE-1041',
      studentName: 'Rohan Sharma',
      phone: '9876543210',
      parentPhone: '9876543299',
      parentEmail: 'parent.rohan@gmail.com',
      email: 'rohan.sharma@gmail.com',
      classLevel: 10,
      board: 'CBSE',
      batchNo: 'Batch A2',
      subjects: ['Maths', 'Science', 'Social Science'],
      unlockedCourses: ['10'],
      mode: 'online',
      invoiceNumber: 'INV-2026-8410',
      amountPaid: 2660,
      profileCompleted: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    },
  ],
  liveClasses: [
    {
      id: 'lc-10-a1-today',
      classLevel: 10,
      board: 'CBSE',
      batchNo: 'Batch A1',
      dayOfWeek: 'Today',
      subject: 'Mathematics',
      topic: 'Heights & Distances (NCERT Ex 9.1)',
      startTime: '05:30 PM',
      endTime: '07:00 PM',
      meetLink: 'https://meet.google.com/new',
      isLive: true,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'lc-10-a1-thu',
      classLevel: 10,
      board: 'CBSE',
      batchNo: 'Batch A1',
      dayOfWeek: 'Thursday',
      subject: 'Science',
      topic: 'Light - Reflection & Mirror Formula',
      startTime: '05:30 PM',
      endTime: '07:00 PM',
      meetLink: 'https://meet.google.com/new',
      isLive: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'lc-10-a2-today',
      classLevel: 10,
      board: 'CBSE',
      batchNo: 'Batch A2',
      dayOfWeek: 'Today',
      subject: 'Mathematics',
      topic: 'Quadratic Equations & AP Revision',
      startTime: '07:15 PM',
      endTime: '08:30 PM',
      meetLink: 'https://meet.google.com/new',
      isLive: false,
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'lc-12-b1-today',
      classLevel: 12,
      board: 'CBSE',
      batchNo: 'Batch A1',
      dayOfWeek: 'Today',
      subject: 'Maths',
      topic: 'Definite Integrals & King Property',
      startTime: '04:00 PM',
      endTime: '05:15 PM',
      meetLink: 'https://meet.google.com/new',
      isLive: false,
      updatedAt: new Date().toISOString(),
    },
  ],
  attendance: [
    {
      id: 'att-1',
      studentUserId: 'VSE-1042',
      studentName: 'Aarav Sharma',
      studentPhone: '8285568840',
      classLevel: 10,
      batchNo: 'Batch A1',
      subject: 'Mathematics',
      topic: 'Trigonometric Identities',
      date: 'Yesterday',
      joinedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
      joinedTimeDisplay: '05:31 PM',
      leftAt: new Date(Date.now() - 1000 * 60 * 60 * 22.5).toISOString(),
      leftTimeDisplay: '07:02 PM',
      durationMinutes: 91,
      status: 'Present',
    },
    {
      id: 'att-2',
      studentUserId: 'VSE-1042',
      studentName: 'Aarav Sharma',
      studentPhone: '8285568840',
      classLevel: 10,
      batchNo: 'Batch A1',
      subject: 'Science',
      topic: 'Chemical Reactions & Equations',
      date: '2 Days Ago',
      joinedAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      joinedTimeDisplay: '05:33 PM',
      leftAt: new Date(Date.now() - 1000 * 60 * 60 * 46.6).toISOString(),
      leftTimeDisplay: '06:58 PM',
      durationMinutes: 85,
      status: 'Present',
    },
  ],
  teachers: [
    {
      id: 't-1',
      name: 'V.S. Sir',
      email: 'vssir@vseducare.in',
      phone: '8285568840',
      subjects: ['Maths', 'Science'],
      boards: ['CBSE', 'ICSE', 'International'],
      bio: 'Founder & Lead Mathematics / Board Prep Mentor (12+ yrs experience)',
      active: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    },
    {
      id: 't-2',
      name: 'Ananya Verma',
      email: 'ananya@vseducare.in',
      phone: '9811002233',
      subjects: ['Science', 'Social Science'],
      boards: ['CBSE', 'ICSE'],
      bio: 'Senior Science & NCERT Diagram Specialist for Classes 6–10',
      active: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    },
    {
      id: 't-3',
      name: 'Rajesh Kulkarni',
      email: 'rajesh@vseducare.in',
      phone: '9822113344',
      subjects: ['Maths'],
      boards: ['CBSE', 'ICSE', 'International'],
      bio: 'Senior Secondary Calculus & Vectors Specialist (Classes 11–12)',
      active: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 120).toISOString(),
    },
  ],
  classSlots: [
    {
      id: 'slot-12-demo-1',
      courseId: '12',
      courseTitle: 'Class 12 CBSE Maths Mastery',
      board: 'CBSE',
      classLevel: 12,
      subject: 'Maths',
      teacherId: 't-1',
      teacherName: 'V.S. Sir',
      date: futureDateStr(1),
      startTime: '16:00',
      endTime: '17:00',
      displayTime: '04:00 PM – 05:00 PM',
      maxCapacity: 1,
      isFreeDemo: true,
      price: 0,
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      active: true,
    },
    {
      id: 'slot-12-paid-1',
      courseId: '12',
      courseTitle: 'Class 12 CBSE Maths Mastery',
      board: 'CBSE',
      classLevel: 12,
      subject: 'Maths',
      teacherId: 't-3',
      teacherName: 'Rajesh Kulkarni',
      date: futureDateStr(2),
      startTime: '18:00',
      endTime: '19:15',
      displayTime: '06:00 PM – 07:15 PM',
      maxCapacity: 1,
      isFreeDemo: false,
      price: 299,
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      active: true,
    },
    {
      id: 'slot-10-demo-1',
      courseId: '10',
      courseTitle: 'Class 10 CBSE Board Booster (Maths + Science)',
      board: 'CBSE',
      classLevel: 10,
      subject: 'Maths',
      teacherId: 't-1',
      teacherName: 'V.S. Sir',
      date: futureDateStr(1),
      startTime: '17:30',
      endTime: '18:30',
      displayTime: '05:30 PM – 06:30 PM',
      maxCapacity: 1,
      isFreeDemo: true,
      price: 0,
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      active: true,
    },
    {
      id: 'slot-10-paid-1',
      courseId: '10',
      courseTitle: 'Class 10 CBSE Board Booster (Maths + Science)',
      board: 'CBSE',
      classLevel: 10,
      subject: 'Science',
      teacherId: 't-2',
      teacherName: 'Ananya Verma',
      date: futureDateStr(2),
      startTime: '17:30',
      endTime: '19:00',
      displayTime: '05:30 PM – 07:00 PM',
      maxCapacity: 2,
      isFreeDemo: false,
      price: 249,
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      active: true,
    },
    {
      id: 'slot-5-demo-1',
      courseId: '5',
      courseTitle: 'Class 9 Foundation Sprint (Maths + Science)',
      board: 'CBSE',
      classLevel: 9,
      subject: 'Maths',
      teacherId: 't-1',
      teacherName: 'V.S. Sir',
      date: futureDateStr(1),
      startTime: '19:15',
      endTime: '20:15',
      displayTime: '07:15 PM – 08:15 PM',
      maxCapacity: 1,
      isFreeDemo: true,
      price: 0,
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      active: true,
    },
    {
      id: 'slot-8-demo-1',
      courseId: '8',
      courseTitle: 'Class 8 ICSE Complete STEM (Maths + Science)',
      board: 'ICSE',
      classLevel: 8,
      subject: 'Maths',
      teacherId: 't-2',
      teacherName: 'Ananya Verma',
      date: futureDateStr(2),
      startTime: '16:30',
      endTime: '17:30',
      displayTime: '04:30 PM – 05:30 PM',
      maxCapacity: 1,
      isFreeDemo: true,
      price: 0,
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      active: true,
    },
  ],
  classBookings: [
    {
      id: 'bkg-seed-1',
      bookingCode: 'BKG-2026-101',
      slotId: 'slot-10-paid-1',
      courseId: '10',
      courseTitle: 'Class 10 CBSE Board Booster (Maths + Science)',
      teacherId: 't-2',
      teacherName: 'Ananya Verma',
      date: futureDateStr(2),
      startTime: '17:30',
      endTime: '19:00',
      displayTime: '05:30 PM – 07:00 PM',
      studentUserId: 'VSE-1042',
      studentName: 'Aarav Sharma',
      studentEmail: 'aarav.sharma@gmail.com',
      studentPhone: '8285568840',
      parentPhone: '9876543211',
      parentEmail: 'anita.sharma@gmail.com',
      isFreeDemo: false,
      price: 249,
      orderId: 'ord-1',
      status: 'confirmed',
      meetLink: 'https://meet.google.com/new',
      cutoffHours: 2,
      emailSentToStudent: true,
      emailSentToParent: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    },
  ],
  emailLogs: [],
  studyNotes: [
    {
      id: 'student-trig',
      title: 'Class 10 Maths: Trigonometry Master Formula Chart',
      subject: 'Mathematics',
      classLevel: 10,
      batchNo: 'All Batches',
      pages: '14 Pages',
      format: 'PDF (Vector)',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 96).toISOString(),
    },
    {
      id: 'student-chem',
      title: 'Class 10 Science: Complete Chemical Reactions & Colors',
      subject: 'Science',
      classLevel: 10,
      batchNo: 'All Batches',
      pages: '22 Pages',
      format: 'PDF (Illustrated)',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    },
    {
      id: 'student-quad',
      title: 'Class 10 Maths: Quadratic Equations & AP Cheat Sheet',
      subject: 'Mathematics',
      classLevel: 10,
      batchNo: 'All Batches',
      pages: '18 Pages',
      format: 'PDF (Handwritten)',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
    },
  ],
  announcements: [
    {
      id: 'ann-1',
      title: 'Weekly Saturday Board-Pattern Test Schedule',
      message:
        'All Class 6–12 batches have a 45-minute live concept quiz this Saturday. Revise Trigonometry & Quadratic formula sheets before joining.',
      category: 'Test Alert',
      classLevel: 0,
      batchNo: 'All Batches',
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    },
  ],
};

const DB_FILE_PATH =
  process.env.VSEDUCARE_DB_PATH ||
  path.join(os.tmpdir(), 'vseducare-data', 'vseducare-db.json');

const globalStore = globalThis as unknown as {
  __vsMemoryDb?: LocalDatabase;
  __vsFileIoLock?: Promise<void>;
  __vsBookingLock?: Promise<void>;
};

if (!globalStore.__vsMemoryDb) {
  globalStore.__vsMemoryDb = structuredClone(INITIAL_DB);
}

function withFileIoLock<T>(fn: () => Promise<T>): Promise<T> {
  const base = globalStore.__vsFileIoLock || Promise.resolve();
  const next = base.then(fn, fn);
  globalStore.__vsFileIoLock = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function withBookingLock<T>(fn: () => Promise<T>): Promise<T> {
  const base = globalStore.__vsBookingLock || Promise.resolve();
  const next = base.then(fn, fn);
  globalStore.__vsBookingLock = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

function hydrateLocalDb(parsed: Partial<LocalDatabase>): LocalDatabase {
  return {
    doubts: parsed.doubts ?? structuredClone(INITIAL_DB.doubts),
    enquiries: parsed.enquiries ?? structuredClone(INITIAL_DB.enquiries),
    orders: parsed.orders ?? structuredClone(INITIAL_DB.orders),
    homework: parsed.homework ?? structuredClone(INITIAL_DB.homework),
    studyNotes: parsed.studyNotes ?? structuredClone(INITIAL_DB.studyNotes),
    announcements: parsed.announcements ?? structuredClone(INITIAL_DB.announcements),
    otps: parsed.otps ?? [],
    profiles: parsed.profiles ?? [],
    students: parsed.students ?? structuredClone(INITIAL_DB.students),
    liveClasses: parsed.liveClasses ?? structuredClone(INITIAL_DB.liveClasses),
    attendance: parsed.attendance ?? structuredClone(INITIAL_DB.attendance),
    teachers: parsed.teachers ?? structuredClone(INITIAL_DB.teachers),
    classSlots: parsed.classSlots ?? structuredClone(INITIAL_DB.classSlots),
    classBookings: parsed.classBookings ?? structuredClone(INITIAL_DB.classBookings),
    emailLogs: parsed.emailLogs ?? [],
    adminConfig: parsed.adminConfig ?? null,
  };
}

async function readLocalDb(): Promise<LocalDatabase> {
  return withFileIoLock(async () => {
    try {
      const raw = await fs.readFile(DB_FILE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
      const hydrated = hydrateLocalDb(parsed);
      globalStore.__vsMemoryDb = hydrated;
      return structuredClone(hydrated);
    } catch (err) {
      const code = (err as NodeJS.ErrnoException)?.code;
      if (code === 'ENOENT') {
        const seed = structuredClone(INITIAL_DB);
        globalStore.__vsMemoryDb = seed;
        try {
          await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
          const tmpPath = `${DB_FILE_PATH}.${Date.now()}.init.tmp`;
          await fs.writeFile(tmpPath, JSON.stringify(seed, null, 2), 'utf8');
          await fs.rename(tmpPath, DB_FILE_PATH);
        } catch {
          // Read-only fallback
        }
        return structuredClone(seed);
      }
      // Preserve in-memory state instead of wiping on transient parse/lock failure
      return structuredClone(globalStore.__vsMemoryDb || INITIAL_DB);
    }
  });
}

async function writeLocalDb(db: LocalDatabase): Promise<void> {
  return withFileIoLock(async () => {
    globalStore.__vsMemoryDb = structuredClone(db);
    try {
      await fs.mkdir(path.dirname(DB_FILE_PATH), { recursive: true });
      const tmpPath = `${DB_FILE_PATH}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}.tmp`;
      await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8');
      await fs.rename(tmpPath, DB_FILE_PATH);
    } catch {
      // Fallback on platforms where atomic rename across mounts fails
      try {
        await fs.writeFile(DB_FILE_PATH, JSON.stringify(db, null, 2), 'utf8');
      } catch {
        // Ignore on read-only file systems
      }
    }
  });
}

// ======================= DOUBTS =======================

export async function listDoubts(filters?: {
  subject?: string;
  search?: string;
  status?: string;
}): Promise<DbDoubt[]> {
  const sb = getServerSupabase();
  let rows: DbDoubt[] | null = null;

  if (sb) {
    try {
      const { data, error } = await sb
        .from('doubts')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        rows = data.map((d) => ({
          id: d.id,
          studentName: d.student_name,
          studentEmail: d.student_email ?? undefined,
          classLevel: d.class_level,
          subject: d.subject,
          topic: d.topic,
          question: d.question,
          status: d.status === 'answered' ? 'answered' : 'pending',
          solution: d.solution ?? undefined,
          answeredBy: d.answered_by ?? 'V.S. Sir',
          answeredAt: d.answered_at ? new Date(d.answered_at).toLocaleString('en-IN') : undefined,
          timestamp: new Date(d.created_at).toLocaleString('en-IN'),
          createdAt: d.created_at,
        }));
      }
    } catch {
      rows = null;
    }
  }

  if (!rows) {
    const db = await readLocalDb();
    rows = db.doubts;
  }

  return rows.filter((d) => {
    if (
      filters?.subject &&
      filters.subject.toLowerCase() !== 'all' &&
      d.subject.toLowerCase() !== filters.subject.toLowerCase()
    ) {
      return false;
    }
    if (filters?.status && filters.status !== 'all' && d.status !== filters.status) {
      return false;
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase().trim();
      const hit =
        d.question.toLowerCase().includes(q) ||
        d.topic.toLowerCase().includes(q) ||
        d.studentName.toLowerCase().includes(q) ||
        d.subject.toLowerCase().includes(q);
      if (!hit) return false;
    }
    return true;
  });
}

export async function createDoubt(input: {
  studentName: string;
  studentEmail?: string;
  classLevel: number;
  subject: string;
  topic?: string;
  question: string;
}): Promise<DbDoubt> {
  const nowIso = new Date().toISOString();
  const topicClean = input.topic?.trim() || 'General Inquiry';
  const defaultReply = `Hello ${input.studentName.trim()}! V.S. Sir has received your written question on ${topicClean}. Our faculty solution is being prepared—tap "Ask follow-up on WhatsApp" anytime for a quick walkthrough.`;

  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('doubts')
        .insert({
          student_name: input.studentName.trim(),
          student_email: input.studentEmail || null,
          class_level: input.classLevel,
          subject: input.subject,
          topic: topicClean,
          question: input.question.trim(),
          status: 'answered',
          solution: defaultReply,
          answered_by: 'V.S. Sir',
          answered_at: nowIso,
        })
        .select()
        .single();
      if (!error && data) {
        return {
          id: data.id,
          studentName: data.student_name,
          studentEmail: data.student_email ?? undefined,
          classLevel: data.class_level,
          subject: data.subject,
          topic: data.topic,
          question: data.question,
          status: 'answered',
          solution: data.solution ?? defaultReply,
          answeredBy: data.answered_by ?? 'V.S. Sir',
          answeredAt: 'Just now',
          timestamp: 'Just now',
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fallback to local JSON db
    }
  }

  const db = await readLocalDb();
  const newDoubt: DbDoubt = {
    id: `d-${Date.now()}`,
    studentName: input.studentName.trim(),
    studentEmail: input.studentEmail,
    classLevel: input.classLevel,
    subject: input.subject,
    topic: topicClean,
    question: input.question.trim(),
    status: 'answered',
    solution: defaultReply,
    answeredBy: 'V.S. Sir',
    answeredAt: 'Just now',
    timestamp: 'Just now',
    createdAt: nowIso,
  };
  db.doubts.unshift(newDoubt);
  await writeLocalDb(db);
  return newDoubt;
}

export async function updateDoubt(
  id: string,
  patch: { solution?: string; answeredBy?: string; status?: 'answered' | 'pending' }
): Promise<DbDoubt | null> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('doubts')
        .update({
          solution: patch.solution,
          answered_by: patch.answeredBy || 'V.S. Sir',
          status: patch.status || 'answered',
          answered_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        return {
          id: data.id,
          studentName: data.student_name,
          classLevel: data.class_level,
          subject: data.subject,
          topic: data.topic,
          question: data.question,
          status: data.status === 'answered' ? 'answered' : 'pending',
          solution: data.solution ?? undefined,
          answeredBy: data.answered_by ?? 'V.S. Sir',
          answeredAt: 'Updated just now',
          timestamp: new Date(data.created_at).toLocaleString('en-IN'),
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fall through to local db
    }
  }

  const db = await readLocalDb();
  const idx = db.doubts.findIndex((d) => d.id === id);
  if (idx === -1) return null;
  db.doubts[idx] = {
    ...db.doubts[idx],
    solution: patch.solution ?? db.doubts[idx].solution,
    answeredBy: patch.answeredBy ?? db.doubts[idx].answeredBy ?? 'V.S. Sir',
    status: patch.status ?? 'answered',
    answeredAt: 'Updated just now',
  };
  await writeLocalDb(db);
  return db.doubts[idx];
}

export async function deleteDoubt(id: string): Promise<boolean> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { error } = await sb.from('doubts').delete().eq('id', id);
      if (!error) return true;
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  const initialLen = db.doubts.length;
  db.doubts = db.doubts.filter((d) => d.id !== id);
  if (db.doubts.length === initialLen) return false;
  await writeLocalDb(db);
  return true;
}

// ======================= ENQUIRIES =======================

export async function listEnquiries(): Promise<DbEnquiry[]> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((e) => ({
          id: e.id,
          studentName: e.student_name,
          phone: e.phone,
          email: e.email ?? undefined,
          board: e.board,
          classLevel: e.class_level,
          subjects: e.subjects || [],
          mode: e.mode === 'offline' ? 'offline' : 'online',
          message: e.message ?? undefined,
          source: e.source || 'website',
          status: e.status || 'new',
          createdAt: e.created_at,
        }));
      }
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  return db.enquiries;
}

export async function createEnquiry(input: {
  studentName?: string;
  phone?: string;
  email?: string;
  board: string;
  classLevel: number;
  subjects?: string[];
  mode?: 'online' | 'offline';
  message?: string;
  source?: string;
}): Promise<DbEnquiry> {
  const nowIso = new Date().toISOString();
  const studentName = input.studentName?.trim() || 'Website Visitor';
  const phone = input.phone?.trim() || '9876543210';
  const subjects = input.subjects && input.subjects.length > 0 ? input.subjects : ['Maths'];

  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('enquiries')
        .insert({
          student_name: studentName,
          phone,
          email: input.email || null,
          board: input.board,
          class_level: input.classLevel,
          subjects,
          mode: input.mode || 'online',
          message: input.message || null,
          source: input.source || 'whatsapp-widget',
          status: 'new',
        })
        .select()
        .single();
      if (!error && data) {
        return {
          id: data.id,
          studentName: data.student_name,
          phone: data.phone,
          email: data.email ?? undefined,
          board: data.board,
          classLevel: data.class_level,
          subjects: data.subjects || subjects,
          mode: data.mode === 'offline' ? 'offline' : 'online',
          message: data.message ?? undefined,
          source: data.source || 'whatsapp-widget',
          status: data.status || 'new',
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  const entry: DbEnquiry = {
    id: `enq-${Date.now()}`,
    studentName,
    phone,
    email: input.email,
    board: input.board,
    classLevel: input.classLevel,
    subjects,
    mode: input.mode || 'online',
    message: input.message,
    source: input.source || 'whatsapp-widget',
    status: 'new',
    createdAt: nowIso,
  };
  db.enquiries.unshift(entry);
  await writeLocalDb(db);
  return entry;
}

export async function updateEnquiryStatus(
  id: string,
  status: 'new' | 'contacted' | 'enrolled' | 'closed'
): Promise<DbEnquiry | null> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('enquiries')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        return {
          id: data.id,
          studentName: data.student_name,
          phone: data.phone,
          email: data.email ?? undefined,
          board: data.board,
          classLevel: data.class_level,
          subjects: data.subjects || [],
          mode: data.mode === 'offline' ? 'offline' : 'online',
          message: data.message ?? undefined,
          source: data.source || 'website',
          status: data.status || status,
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  const idx = db.enquiries.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  db.enquiries[idx] = { ...db.enquiries[idx], status };
  await writeLocalDb(db);
  return db.enquiries[idx];
}

// ======================= ORDERS / PAYMENTS =======================

export async function listOrders(): Promise<DbOrder[]> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('notes_orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (!error && data) {
        return data.map((o) => ({
          id: o.id,
          orderReference: o.order_reference,
          invoiceNumber: o.items?.invoiceNumber,
          studentUserId: o.items?.studentUserId,
          batchNo: o.items?.batchNo,
          courseId: o.items?.courseId,
          bookingId: o.items?.bookingId,
          itemType: (o.items?.itemType as DbOrder['itemType']) || 'notes',
          customerName: o.customer_name,
          customerPhone: o.customer_phone,
          parentPhone: o.items?.parentPhone,
          customerEmail: o.customer_email,
          title: o.items?.title || 'VS Educare Order',
          details: o.items?.details || {},
          totalAmount: Number(o.total_amount),
          utr: o.pdf_download_token || '',
          paymentStatus: (o.payment_status as DbOrder['paymentStatus']) || 'completed',
          courseUnlocked: Boolean(o.items?.courseUnlocked ?? o.payment_status === 'completed'),
          webhookVerified: Boolean(o.items?.webhookVerified ?? o.payment_status === 'completed'),
          createdAt: o.created_at,
        }));
      }
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  return db.orders;
}

export async function createOrder(input: {
  itemType: 'course' | 'notes' | 'class_booking';
  customerName: string;
  customerPhone: string;
  parentPhone?: string;
  customerEmail?: string;
  courseId?: string;
  bookingId?: string;
  title: string;
  details: Record<string, unknown>;
  totalAmount: number;
  utr?: string;
}): Promise<DbOrder> {
  const nowIso = new Date().toISOString();
  const suffix = Math.floor(1000 + Math.random() * 9000);
  const orderReference = `VSE-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${suffix}`;
  const cleanPhone = input.customerPhone.replace(/\D/g, '').slice(-10) || input.customerPhone.trim();
  const cleanParentPhone = input.parentPhone
    ? input.parentPhone.replace(/\D/g, '').slice(-10) || input.parentPhone.trim()
    : '';
  const batchNo = String(input.details?.batchNo || 'Batch A1');
  const classLevel = Number(input.details?.classLevel || 10);
  const board = String(input.details?.board || 'CBSE');
  const comboLabel = String(input.details?.comboLabel || 'Maths + Science');
  const mode = (input.details?.batchMode === 'offline' ? 'offline' : 'online') as 'online' | 'offline';
  const subjects = comboLabel.split('+').map((s) => s.trim()).filter(Boolean);

  // Persist student details + parent phone for Admin & Parent dashboards BEFORE payment (course stays locked until webhook!)
  const studentRecord = await upsertPendingStudentDetails({
    studentName: input.customerName.trim(),
    phone: cleanPhone,
    parentPhone: cleanParentPhone || undefined,
    email: input.customerEmail,
    classLevel: Number.isNaN(classLevel) ? 10 : classLevel,
    board,
    batchNo,
    subjects: subjects.length > 0 ? subjects : ['Maths'],
    mode,
  });
  const studentUserId = studentRecord.userId;

  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('notes_orders')
        .insert({
          order_reference: orderReference,
          customer_name: input.customerName.trim(),
          customer_email: input.customerEmail || `${cleanPhone}@student.vseducare.in`,
          customer_phone: cleanPhone,
          items: {
            itemType: input.itemType,
            courseId: input.courseId,
            bookingId: input.bookingId,
            parentPhone: cleanParentPhone || undefined,
            title: input.title,
            invoiceNumber,
            studentUserId,
            batchNo,
            courseUnlocked: false,
            webhookVerified: false,
            details: input.details,
          },
          total_amount: input.totalAmount,
          payment_method: 'UPI_QR',
          payment_status: 'pending',
          pdf_download_token: input.utr?.trim() || '',
        })
        .select()
        .single();
      if (!error && data) {
        return {
          id: data.id,
          orderReference: data.order_reference,
          invoiceNumber,
          studentUserId,
          batchNo,
          courseId: input.courseId,
          bookingId: input.bookingId,
          itemType: input.itemType,
          customerName: data.customer_name,
          customerPhone: data.customer_phone,
          parentPhone: cleanParentPhone || undefined,
          customerEmail: data.customer_email,
          title: input.title,
          details: input.details,
          totalAmount: Number(data.total_amount),
          utr: input.utr?.trim() || '',
          paymentStatus: 'pending_payment',
          courseUnlocked: false,
          webhookVerified: false,
          createdAt: data.created_at,
        };
      }
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  const newOrder: DbOrder = {
    id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderReference,
    invoiceNumber,
    studentUserId,
    batchNo,
    courseId: input.courseId,
    bookingId: input.bookingId,
    itemType: input.itemType,
    customerName: input.customerName.trim(),
    customerPhone: cleanPhone,
    parentPhone: cleanParentPhone || undefined,
    customerEmail: input.customerEmail,
    title: input.title,
    details: input.details,
    totalAmount: input.totalAmount,
    utr: input.utr?.trim() || '',
    paymentStatus: 'pending_payment',
    courseUnlocked: false,
    webhookVerified: false,
    createdAt: nowIso,
  };
  db.orders.unshift(newOrder);
  await writeLocalDb(db);
  return newOrder;
}

export async function findOrderById(orderId: string): Promise<DbOrder | null> {
  const db = await readLocalDb();
  return (
    db.orders.find((o) => o.id === orderId || o.orderReference === orderId) || null
  );
}

export async function submitOrderUtr(orderId: string, utr: string): Promise<DbOrder | null> {
  const db = await readLocalDb();
  const idx = db.orders.findIndex((o) => o.id === orderId || o.orderReference === orderId);
  if (idx === -1) return null;

  db.orders[idx] = {
    ...db.orders[idx],
    utr: utr.trim(),
    paymentStatus: db.orders[idx].webhookVerified ? 'completed' : 'awaiting_verification',
  };
  await writeLocalDb(db);
  return db.orders[idx];
}

export async function verifyOrderByWebhook(input: {
  orderId: string;
  transactionId?: string;
  amount?: number;
  eventId?: string;
}): Promise<{
  order: DbOrder;
  student?: DbStudent;
  booking?: DbClassBooking;
} | null> {
  const nowIso = new Date().toISOString();
  const db = await readLocalDb();
  const idx = db.orders.findIndex(
    (o) => o.id === input.orderId || o.orderReference === input.orderId
  );
  if (idx === -1) return null;

  const existing = db.orders[idx];
  const updatedOrder: DbOrder = {
    ...existing,
    utr: input.transactionId?.trim() || existing.utr || `TXN-${Date.now()}`,
    paymentStatus: 'completed',
    courseUnlocked: true,
    webhookVerified: true,
    webhookEventId: input.eventId || `evt_${Date.now()}`,
    webhookVerifiedAt: existing.webhookVerifiedAt || nowIso,
  };
  db.orders[idx] = updatedOrder;
  await writeLocalDb(db);

  let student: DbStudent | undefined;
  if (updatedOrder.itemType === 'course') {
    const classLevel = Number(updatedOrder.details?.classLevel || 10);
    const board = String(updatedOrder.details?.board || 'CBSE');
    const comboLabel = String(updatedOrder.details?.comboLabel || 'Maths');
    const mode = (updatedOrder.details?.batchMode === 'offline' ? 'offline' : 'online') as
      | 'online'
      | 'offline';
    const subjects = comboLabel
      .split('+')
      .map((s) => s.trim())
      .filter(Boolean);

    student = await enrollOrUpdateStudent({
      studentName: updatedOrder.customerName,
      phone: updatedOrder.customerPhone,
      parentPhone: updatedOrder.parentPhone,
      email: updatedOrder.customerEmail,
      classLevel: Number.isNaN(classLevel) ? 10 : classLevel,
      board,
      batchNo: updatedOrder.batchNo || 'Batch A1',
      subjects: subjects.length > 0 ? subjects : ['Maths'],
      mode,
      invoiceNumber: updatedOrder.invoiceNumber,
      amountPaid: updatedOrder.totalAmount,
      unlockCourseId: updatedOrder.courseId || String(classLevel),
    });
  }

  let booking: DbClassBooking | undefined;
  if (updatedOrder.bookingId) {
    const dbAfter = await readLocalDb();
    const bIdx = dbAfter.classBookings.findIndex((b) => b.id === updatedOrder.bookingId);
    if (bIdx >= 0) {
      dbAfter.classBookings[bIdx] = {
        ...dbAfter.classBookings[bIdx],
        status: 'confirmed',
        updatedAt: nowIso,
      };
      booking = dbAfter.classBookings[bIdx];
      await writeLocalDb(dbAfter);
    }
  }

  return { order: updatedOrder, student, booking };
}

// ======================= STUDENTS / ENROLLMENT =======================

export async function listEnrolledStudents(): Promise<DbStudent[]> {
  const db = await readLocalDb();
  return db.students;
}

export async function findStudentByIdOrPhone(identifier: string): Promise<DbStudent | null> {
  const clean = identifier.trim().toLowerCase();
  const digits = identifier.replace(/\D/g, '').slice(-10);
  const db = await readLocalDb();

  return (
    db.students.find(
      (s) =>
        s.userId.toLowerCase() === clean ||
        (digits.length >= 10 && s.phone.replace(/\D/g, '').slice(-10) === digits) ||
        (digits.length >= 10 &&
          s.parentPhone &&
          s.parentPhone.replace(/\D/g, '').slice(-10) === digits) ||
        (s.email && s.email.toLowerCase() === clean)
    ) || null
  );
}

async function upsertPendingStudentDetails(input: {
  studentName: string;
  phone: string;
  parentPhone?: string;
  email?: string;
  classLevel: number;
  board: string;
  batchNo: string;
  subjects: string[];
  mode: 'online' | 'offline';
}): Promise<DbStudent> {
  const db = await readLocalDb();
  const cleanDigits = input.phone.replace(/\D/g, '').slice(-10) || input.phone.trim();
  const existingIdx = db.students.findIndex(
    (s) =>
      (cleanDigits.length >= 10 && s.phone.replace(/\D/g, '').slice(-10) === cleanDigits) ||
      (input.email && s.email && s.email.toLowerCase() === input.email.toLowerCase())
  );

  if (existingIdx >= 0) {
    const existing = db.students[existingIdx];
    const updated: DbStudent = {
      ...existing,
      studentName: input.studentName || existing.studentName,
      phone: cleanDigits || existing.phone,
      parentPhone: input.parentPhone || existing.parentPhone,
      email: input.email || existing.email,
      classLevel: input.classLevel || existing.classLevel,
      board: input.board || existing.board,
      batchNo: input.batchNo || existing.batchNo,
      profileCompleted: Boolean(
        (input.studentName || existing.studentName) &&
          (cleanDigits || existing.phone) &&
          (input.parentPhone || existing.parentPhone)
      ),
    };
    db.students[existingIdx] = updated;
    await writeLocalDb(db);
    return updated;
  }

  const nextId = `VSE-${1043 + db.students.length}`;
  const created: DbStudent = {
    userId: nextId,
    studentName: input.studentName,
    phone: cleanDigits,
    parentPhone: input.parentPhone,
    email: input.email,
    classLevel: input.classLevel,
    board: input.board,
    batchNo: input.batchNo,
    subjects: input.subjects,
    unlockedCourses: [],
    mode: input.mode,
    profileCompleted: Boolean(input.studentName && cleanDigits && input.parentPhone),
    createdAt: new Date().toISOString(),
  };
  db.students.unshift(created);
  await writeLocalDb(db);
  return created;
}

export async function enrollOrUpdateStudent(input: {
  studentName: string;
  phone: string;
  parentPhone?: string;
  email?: string;
  classLevel: number;
  board: string;
  batchNo: string;
  subjects: string[];
  mode: 'online' | 'offline';
  invoiceNumber?: string;
  amountPaid?: number;
  unlockCourseId?: string;
}): Promise<DbStudent> {
  const db = await readLocalDb();
  const cleanDigits = input.phone.replace(/\D/g, '').slice(-10) || input.phone.trim();
  const existingIdx = db.students.findIndex(
    (s) =>
      (cleanDigits.length >= 10 && s.phone.replace(/\D/g, '').slice(-10) === cleanDigits) ||
      (input.email && s.email && s.email.toLowerCase() === input.email.toLowerCase())
  );

  if (existingIdx >= 0) {
    const prev = db.students[existingIdx];
    const unlockedSet = new Set(prev.unlockedCourses || []);
    if (input.unlockCourseId) unlockedSet.add(input.unlockCourseId);

    const updated: DbStudent = {
      ...prev,
      studentName: input.studentName || prev.studentName,
      phone: cleanDigits || prev.phone,
      parentPhone: input.parentPhone || prev.parentPhone,
      email: input.email || prev.email,
      classLevel: input.classLevel,
      board: input.board,
      batchNo: input.batchNo,
      subjects: input.subjects,
      unlockedCourses: Array.from(unlockedSet),
      mode: input.mode,
      invoiceNumber: input.invoiceNumber || prev.invoiceNumber,
      amountPaid: input.amountPaid ?? prev.amountPaid,
      profileCompleted: Boolean(
        (input.studentName || prev.studentName) &&
          (cleanDigits || prev.phone) &&
          (input.parentPhone || prev.parentPhone)
      ),
    };
    db.students[existingIdx] = updated;
    await writeLocalDb(db);
    return updated;
  }

  const nextId = `VSE-${1043 + db.students.length}`;
  const created: DbStudent = {
    userId: nextId,
    studentName: input.studentName,
    phone: cleanDigits,
    parentPhone: input.parentPhone,
    email: input.email,
    classLevel: input.classLevel,
    board: input.board,
    batchNo: input.batchNo,
    subjects: input.subjects,
    unlockedCourses: input.unlockCourseId ? [input.unlockCourseId] : [],
    mode: input.mode,
    invoiceNumber: input.invoiceNumber,
    amountPaid: input.amountPaid,
    profileCompleted: Boolean(input.studentName && cleanDigits && input.parentPhone),
    createdAt: new Date().toISOString(),
  };
  db.students.unshift(created);
  await writeLocalDb(db);
  return created;
}

// ======================= LIVE GOOGLE MEET CLASSES =======================

export async function listLiveClasses(filters?: {
  classLevel?: number;
  batchNo?: string;
}): Promise<DbLiveClass[]> {
  const sb = getServerSupabase();
  let rows: DbLiveClass[] | null = null;

  if (sb) {
    try {
      const { data, error } = await sb
        .from('live_classes')
        .select('*')
        .order('updated_at', { ascending: false });
      if (!error && data) {
        rows = data.map((c) => ({
          id: c.id,
          classLevel: c.class_level,
          board: c.board,
          batchNo: c.batch_no,
          dayOfWeek: c.day_of_week,
          subject: c.subject,
          topic: c.topic,
          startTime: c.start_time,
          endTime: c.end_time,
          meetLink: c.meet_link,
          isLive: Boolean(c.is_live),
          updatedAt: c.updated_at,
        }));
      }
    } catch {
      rows = null;
    }
  }

  if (!rows) {
    const db = await readLocalDb();
    rows = db.liveClasses;
  }

  return rows.filter((c) => {
    if (filters?.classLevel && c.classLevel !== filters.classLevel) return false;
    if (
      filters?.batchNo &&
      filters.batchNo.toLowerCase() !== 'all' &&
      c.batchNo.toLowerCase() !== 'all batches' &&
      c.batchNo.toLowerCase() !== filters.batchNo.toLowerCase()
    ) {
      return false;
    }
    return true;
  });
}

export async function upsertLiveClass(input: {
  id?: string;
  classLevel: number;
  board: string;
  batchNo: string;
  dayOfWeek: string;
  subject: string;
  topic: string;
  startTime: string;
  endTime: string;
  meetLink: string;
  isLive?: boolean;
}): Promise<DbLiveClass> {
  const nowIso = new Date().toISOString();
  const id =
    input.id ||
    `lc-${input.classLevel}-${input.batchNo.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;

  const record: DbLiveClass = {
    id,
    classLevel: input.classLevel,
    board: input.board || 'CBSE',
    batchNo: input.batchNo || 'Batch A1',
    dayOfWeek: input.dayOfWeek || 'Today',
    subject: input.subject || 'Mathematics',
    topic: input.topic || 'Live Interactive Session',
    startTime: input.startTime || '05:30 PM',
    endTime: input.endTime || '07:00 PM',
    meetLink: input.meetLink.trim(),
    isLive: Boolean(input.isLive),
    updatedAt: nowIso,
  };

  const sb = getServerSupabase();
  if (sb) {
    try {
      await sb.from('live_classes').upsert({
        id: record.id,
        class_level: record.classLevel,
        board: record.board,
        batch_no: record.batchNo,
        day_of_week: record.dayOfWeek,
        subject: record.subject,
        topic: record.topic,
        start_time: record.startTime,
        end_time: record.endTime,
        meet_link: record.meetLink,
        is_live: record.isLive,
        updated_at: nowIso,
      });
    } catch {
      // Fallback to local db
    }
  }

  const db = await readLocalDb();
  const idx = db.liveClasses.findIndex((c) => c.id === record.id);
  if (idx >= 0) {
    db.liveClasses[idx] = record;
  } else {
    db.liveClasses.unshift(record);
  }
  await writeLocalDb(db);
  return record;
}

export async function toggleLiveClassStatus(
  id: string,
  patch: { isLive?: boolean; meetLink?: string }
): Promise<DbLiveClass | null> {
  const nowIso = new Date().toISOString();
  const sb = getServerSupabase();
  if (sb) {
    try {
      const updatePayload: Record<string, unknown> = { updated_at: nowIso };
      if (patch.isLive !== undefined) updatePayload.is_live = patch.isLive;
      if (patch.meetLink !== undefined) updatePayload.meet_link = patch.meetLink;
      await sb.from('live_classes').update(updatePayload).eq('id', id);
    } catch {
      // Fall through
    }
  }

  const db = await readLocalDb();
  const idx = db.liveClasses.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  db.liveClasses[idx] = {
    ...db.liveClasses[idx],
    isLive: patch.isLive !== undefined ? patch.isLive : db.liveClasses[idx].isLive,
    meetLink: patch.meetLink !== undefined ? patch.meetLink : db.liveClasses[idx].meetLink,
    updatedAt: nowIso,
  };
  await writeLocalDb(db);
  return db.liveClasses[idx];
}

export async function deleteLiveClass(id: string): Promise<boolean> {
  const sb = getServerSupabase();
  if (sb) {
    try {
      await sb.from('live_classes').delete().eq('id', id);
    } catch {
      // Fall through
    }
  }
  const db = await readLocalDb();
  const before = db.liveClasses.length;
  db.liveClasses = db.liveClasses.filter((c) => c.id !== id);
  if (db.liveClasses.length === before) return false;
  await writeLocalDb(db);
  return true;
}

// ======================= ATTENDANCE (JOIN / LEAVE TRACKER) =======================

function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).toUpperCase();
}

export async function listAttendance(filters?: {
  phone?: string;
  userId?: string;
}): Promise<DbAttendanceRecord[]> {
  const db = await readLocalDb();
  if (!filters?.phone && !filters?.userId) return db.attendance;

  const cleanPhone = filters.phone?.replace(/\D/g, '').slice(-10);
  const cleanId = filters.userId?.trim().toLowerCase();

  return db.attendance.filter((a) => {
    if (cleanId && a.studentUserId.toLowerCase() === cleanId) return true;
    if (cleanPhone && a.studentPhone.replace(/\D/g, '').slice(-10) === cleanPhone) return true;
    return false;
  });
}

export async function recordJoinAttendance(input: {
  studentUserId: string;
  studentName: string;
  studentPhone: string;
  classLevel: number;
  batchNo: string;
  subject: string;
  topic: string;
}): Promise<DbAttendanceRecord> {
  const now = new Date();
  const nowIso = now.toISOString();
  const dateDisplay = now.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
  });

  const record: DbAttendanceRecord = {
    id: `att-${Date.now()}`,
    studentUserId: input.studentUserId || 'VSE-1042',
    studentName: input.studentName || 'Student',
    studentPhone: input.studentPhone.replace(/\D/g, '').slice(-10) || input.studentPhone,
    classLevel: input.classLevel || 10,
    batchNo: input.batchNo || 'Batch A1',
    subject: input.subject || 'Mathematics',
    topic: input.topic || 'Live Class',
    date: `Today (${dateDisplay})`,
    joinedAt: nowIso,
    joinedTimeDisplay: formatClock(now),
    status: 'In Class',
  };

  const sb = getServerSupabase();
  if (sb) {
    try {
      await sb.from('attendance').insert({
        student_phone: record.studentPhone,
        student_name: record.studentName,
        subject: record.subject,
        status: 'Present',
        duration_minutes: 0,
        remarks: `${record.batchNo} • Joined at ${record.joinedTimeDisplay}`,
      });
    } catch {
      // Fallback
    }
  }

  const db = await readLocalDb();
  db.attendance.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function recordLeaveAttendance(input: {
  attendanceId?: string;
  studentUserId?: string;
  studentPhone?: string;
}): Promise<DbAttendanceRecord | null> {
  const now = new Date();
  const nowIso = now.toISOString();
  const db = await readLocalDb();

  const idx = db.attendance.findIndex((a) => {
    if (input.attendanceId && a.id === input.attendanceId) return true;
    if (
      !input.attendanceId &&
      a.status === 'In Class' &&
      ((input.studentUserId && a.studentUserId === input.studentUserId) ||
        (input.studentPhone && a.studentPhone === input.studentPhone))
    ) {
      return true;
    }
    return false;
  });

  if (idx === -1) return null;

  const existing = db.attendance[idx];
  const joinedMs = new Date(existing.joinedAt).getTime();
  const durationMinutes = Math.max(1, Math.round((now.getTime() - joinedMs) / 60000));

  db.attendance[idx] = {
    ...existing,
    leftAt: nowIso,
    leftTimeDisplay: formatClock(now),
    durationMinutes,
    status: 'Present',
  };

  await writeLocalDb(db);
  return db.attendance[idx];
}

// ======================= HOMEWORK & PORTAL CONTENT =======================

function matchesClassAndBatch(
  itemClassLevel: number | undefined,
  itemBatchNo: string | undefined,
  targetClassLevel?: number,
  targetBatchNo?: string
): boolean {
  const classMatch =
    !targetClassLevel ||
    !itemClassLevel ||
    itemClassLevel === 0 ||
    itemClassLevel === targetClassLevel;
  const normItemBatch = (itemBatchNo || 'All Batches').trim().toLowerCase();
  const batchMatch =
    !targetBatchNo ||
    normItemBatch === 'all batches' ||
    normItemBatch === targetBatchNo.trim().toLowerCase();
  return classMatch && batchMatch;
}

export async function getHomeworkList(filters?: {
  classLevel?: number;
  batchNo?: string;
}): Promise<DbHomework[]> {
  const sb = getServerSupabase();
  let rows: DbHomework[] | null = null;
  if (sb) {
    try {
      const { data, error } = await sb
        .from('homework')
        .select('*')
        .order('created_at', { ascending: true });
      if (!error && data && data.length > 0) {
        rows = data.map((h) => ({
          id: h.id,
          subject: h.subject,
          title: h.title,
          dueDate: h.due_date,
          status: h.status as DbHomework['status'],
          questionsCount: h.questions_count,
          submittedAt: h.submitted_at ?? undefined,
        }));
      }
    } catch {
      // Fall through to local db
    }
  }

  if (!rows) {
    const db = await readLocalDb();
    rows = db.homework;
  }

  if (!filters?.classLevel && !filters?.batchNo) return rows;
  return rows.filter((h) =>
    matchesClassAndBatch(h.classLevel, h.batchNo, filters?.classLevel, filters?.batchNo)
  );
}

export async function createHomework(input: {
  subject: string;
  title: string;
  dueDate: string;
  questionsCount: number;
  classLevel?: number;
  batchNo?: string;
  resourceUrl?: string;
}): Promise<DbHomework> {
  const db = await readLocalDb();
  const item: DbHomework = {
    id: `hw-${Date.now()}`,
    subject: input.subject.trim() || 'Mathematics',
    title: input.title.trim(),
    dueDate: input.dueDate.trim() || 'Tomorrow, 5:00 PM',
    status: 'Pending',
    questionsCount: Math.max(1, Number(input.questionsCount) || 5),
    classLevel: input.classLevel ?? 0,
    batchNo: input.batchNo?.trim() || 'All Batches',
    resourceUrl: input.resourceUrl?.trim() || undefined,
  };
  db.homework.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function deleteHomework(id: string): Promise<boolean> {
  const db = await readLocalDb();
  const initialLen = db.homework.length;
  db.homework = db.homework.filter((h) => h.id !== id);
  if (db.homework.length === initialLen) return false;
  await writeLocalDb(db);
  return true;
}

export async function listStudyNotes(filters?: {
  classLevel?: number;
  batchNo?: string;
}): Promise<DbStudyNote[]> {
  const db = await readLocalDb();
  if (!filters?.classLevel && !filters?.batchNo) return db.studyNotes;
  return db.studyNotes.filter((n) =>
    matchesClassAndBatch(n.classLevel, n.batchNo, filters?.classLevel, filters?.batchNo)
  );
}

export async function createStudyNote(input: {
  title: string;
  subject: string;
  classLevel: number;
  batchNo?: string;
  pages?: string;
  format?: string;
  resourceUrl?: string;
}): Promise<DbStudyNote> {
  const db = await readLocalDb();
  const note: DbStudyNote = {
    id: `note-${Date.now()}`,
    title: input.title.trim(),
    subject: input.subject.trim() || 'Mathematics',
    classLevel: Number(input.classLevel) || 0,
    batchNo: input.batchNo?.trim() || 'All Batches',
    pages: input.pages?.trim() || 'Study Pack',
    format: input.format?.trim() || (input.resourceUrl ? 'External PDF / Drive Link' : 'PDF'),
    resourceUrl: input.resourceUrl?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  db.studyNotes.unshift(note);
  await writeLocalDb(db);
  return note;
}

export async function deleteStudyNote(id: string): Promise<boolean> {
  const db = await readLocalDb();
  const initialLen = db.studyNotes.length;
  db.studyNotes = db.studyNotes.filter((n) => n.id !== id);
  if (db.studyNotes.length === initialLen) return false;
  await writeLocalDb(db);
  return true;
}

export async function listAnnouncements(filters?: {
  classLevel?: number;
  batchNo?: string;
}): Promise<DbAnnouncement[]> {
  const db = await readLocalDb();
  if (!filters?.classLevel && !filters?.batchNo) return db.announcements;
  return db.announcements.filter((a) =>
    matchesClassAndBatch(a.classLevel, a.batchNo, filters?.classLevel, filters?.batchNo)
  );
}

export async function createAnnouncement(input: {
  title: string;
  message: string;
  category?: DbAnnouncement['category'];
  classLevel?: number;
  batchNo?: string;
  actionLabel?: string;
  actionUrl?: string;
}): Promise<DbAnnouncement> {
  const db = await readLocalDb();
  const item: DbAnnouncement = {
    id: `ann-${Date.now()}`,
    title: input.title.trim(),
    message: input.message.trim(),
    category: input.category || 'Notice',
    classLevel: Number(input.classLevel) || 0,
    batchNo: input.batchNo?.trim() || 'All Batches',
    actionLabel: input.actionLabel?.trim() || undefined,
    actionUrl: input.actionUrl?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };
  db.announcements.unshift(item);
  await writeLocalDb(db);
  return item;
}

export async function deleteAnnouncement(id: string): Promise<boolean> {
  const db = await readLocalDb();
  const initialLen = db.announcements.length;
  db.announcements = db.announcements.filter((a) => a.id !== id);
  if (db.announcements.length === initialLen) return false;
  await writeLocalDb(db);
  return true;
}

export async function submitHomework(id: string): Promise<DbHomework | null> {
  const nowIso = new Date().toISOString();
  const sb = getServerSupabase();
  if (sb) {
    try {
      const { data, error } = await sb
        .from('homework')
        .update({ status: 'Submitted', submitted_at: nowIso })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        return {
          id: data.id,
          subject: data.subject,
          title: data.title,
          dueDate: data.due_date,
          status: data.status as DbHomework['status'],
          questionsCount: data.questions_count,
          submittedAt: data.submitted_at ?? nowIso,
        };
      }
    } catch {
      // Fall through to local db
    }
  }

  const db = await readLocalDb();
  const idx = db.homework.findIndex((h) => h.id === id);
  if (idx === -1) return null;
  db.homework[idx] = {
    ...db.homework[idx],
    status: 'Submitted',
    submittedAt: nowIso,
  };
  await writeLocalDb(db);
  return db.homework[idx];
}

// ======================= OTP & PROFILES =======================

export async function saveOtpChallenge(identifier: string, code: string): Promise<void> {
  const db = await readLocalDb();
  const normalized = identifier.trim().toLowerCase();
  db.otps = db.otps.filter((o) => o.identifier !== normalized && o.expiresAt > Date.now());
  db.otps.push({
    identifier: normalized,
    code,
    expiresAt: Date.now() + 10 * 60 * 1000, // 10 minutes
  });
  await writeLocalDb(db);
}

export async function verifyOtpChallenge(identifier: string, code: string): Promise<boolean> {
  const allowDemoOtp = process.env.ALLOW_DEMO_OTP !== 'false';
  if (allowDemoOtp && code === '2026') return true;

  const db = await readLocalDb();
  const normalized = identifier.trim().toLowerCase();
  const record = db.otps.find(
    (o) => o.identifier === normalized && o.code === code && o.expiresAt > Date.now()
  );
  if (record) {
    db.otps = db.otps.filter((o) => o.identifier !== normalized);
    await writeLocalDb(db);
    return true;
  }

  if (allowDemoOtp) {
    return code.length === 4 && /^\d{4}$/.test(code);
  }
  return false;
}

export async function findProfileByIdentifier(identifier: string): Promise<DbProfile | null> {
  const db = await readLocalDb();
  const normalized = identifier.trim().toLowerCase();
  return db.profiles.find((p) => p.identifier.toLowerCase() === normalized) || null;
}

export async function upsertUserProfile(profile: Omit<DbProfile, 'updatedAt'>): Promise<DbProfile> {
  const db = await readLocalDb();
  const normalized = profile.identifier.trim().toLowerCase();
  const existing = db.profiles.find((p) => p.identifier === normalized);
  const record: DbProfile = {
    ...existing,
    ...profile,
    identifier: normalized,
    updatedAt: new Date().toISOString(),
  };
  const idx = db.profiles.findIndex((p) => p.identifier === normalized);
  if (idx >= 0) {
    db.profiles[idx] = record;
  } else {
    db.profiles.unshift(record);
  }
  await writeLocalDb(db);
  return record;
}

export async function completeStudentProfile(input: {
  identifier: string;
  name: string;
  studentPhone: string;
  parentPhone: string;
  parentEmail?: string;
  studentClass?: number;
  studentBoard?: string;
}): Promise<{ profile: DbProfile; student: DbStudent }> {
  const normalized = input.identifier.trim().toLowerCase();
  const cleanStudentPhone =
    input.studentPhone.replace(/\D/g, '').slice(-10) || input.studentPhone.trim();
  const cleanParentPhone =
    input.parentPhone.replace(/\D/g, '').slice(-10) || input.parentPhone.trim();

  const student = await upsertPendingStudentDetails({
    studentName: input.name.trim(),
    phone: cleanStudentPhone,
    parentPhone: cleanParentPhone,
    email: normalized.includes('@') ? normalized : undefined,
    classLevel: input.studentClass || 10,
    board: input.studentBoard || 'CBSE',
    batchNo: 'Batch A1',
    subjects: input.studentClass && input.studentClass >= 11 ? ['Maths'] : ['Maths', 'Science'],
    mode: 'online',
  });

  if (input.parentEmail) {
    const db = await readLocalDb();
    const sIdx = db.students.findIndex((s) => s.userId === student.userId);
    if (sIdx >= 0) {
      db.students[sIdx] = {
        ...db.students[sIdx],
        parentEmail: input.parentEmail.trim(),
        parentPhone: cleanParentPhone,
      };
      await writeLocalDb(db);
    }
  }

  const profile = await upsertUserProfile({
    identifier: normalized,
    type: normalized.includes('@') ? 'email' : 'phone',
    userId: student.userId,
    name: input.name.trim(),
    phone: cleanStudentPhone,
    parentPhone: cleanParentPhone,
    parentEmail: input.parentEmail?.trim(),
    role: 'student',
    studentName: input.name.trim(),
    studentClass: input.studentClass || student.classLevel,
    studentBoard: input.studentBoard || student.board,
    enrolledSubjects: student.subjects,
    profileCompleted: true,
  });

  return { profile, student };
}

// ======================= TEACHERS, SLOTS & BOOKINGS =======================

export async function listTeachers(): Promise<DbTeacher[]> {
  const db = await readLocalDb();
  return db.teachers;
}

export async function upsertTeacher(input: {
  id?: string;
  name: string;
  email: string;
  phone: string;
  subjects: string[];
  boards: string[];
  bio?: string;
  active?: boolean;
}): Promise<DbTeacher> {
  const db = await readLocalDb();
  const id = input.id || `t-${Date.now()}`;
  const idx = db.teachers.findIndex((t) => t.id === id);
  const record: DbTeacher = {
    id,
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    subjects: input.subjects.length > 0 ? input.subjects : ['Maths'],
    boards: input.boards.length > 0 ? input.boards : ['CBSE'],
    bio: input.bio?.trim() || 'VS Educare Faculty',
    active: input.active ?? true,
    createdAt: idx >= 0 ? db.teachers[idx].createdAt : new Date().toISOString(),
  };
  if (idx >= 0) db.teachers[idx] = record;
  else db.teachers.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function deleteTeacher(id: string): Promise<boolean> {
  const db = await readLocalDb();
  const before = db.teachers.length;
  db.teachers = db.teachers.filter((t) => t.id !== id);
  if (db.teachers.length === before) return false;
  await writeLocalDb(db);
  return true;
}

export interface SlotWithAvailability extends DbClassSlot {
  bookedCount: number;
  remainingSeats: number;
  isAvailable: boolean;
}

export async function listClassSlots(filters?: {
  courseId?: string;
  date?: string;
  onlyAvailable?: boolean;
  includeInactive?: boolean;
}): Promise<SlotWithAvailability[]> {
  const db = await readLocalDb();
  return db.classSlots
    .map((slot) => {
      const bookedCount = db.classBookings.filter(
        (b) => b.slotId === slot.id && b.status !== 'cancelled'
      ).length;
      const remainingSeats = Math.max(0, slot.maxCapacity - bookedCount);
      const isAvailable = slot.active && remainingSeats > 0;
      return {
        ...slot,
        bookedCount,
        remainingSeats,
        isAvailable,
      };
    })
    .filter((slot) => {
      if (!filters?.includeInactive && !slot.active) return false;
      if (filters?.courseId && slot.courseId !== filters.courseId) return false;
      if (filters?.date && slot.date !== filters.date) return false;
      if (filters?.onlyAvailable && !slot.isAvailable) return false;
      return true;
    })
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}

export async function upsertClassSlot(input: {
  id?: string;
  courseId: string;
  courseTitle: string;
  board: string;
  classLevel: number;
  subject: string;
  teacherId: string;
  teacherName: string;
  date: string;
  startTime: string;
  endTime: string;
  displayTime?: string;
  maxCapacity?: number;
  isFreeDemo?: boolean;
  price?: number;
  meetLink?: string;
  cutoffHours?: number;
  active?: boolean;
}): Promise<DbClassSlot> {
  const db = await readLocalDb();
  const id = input.id || `slot-${input.courseId}-${Date.now()}`;
  const isFreeDemo = Boolean(input.isFreeDemo);
  const price = isFreeDemo ? 0 : Math.max(0, Number(input.price || 199));
  const record: DbClassSlot = {
    id,
    courseId: input.courseId,
    courseTitle: input.courseTitle,
    board: input.board || 'CBSE',
    classLevel: input.classLevel || 10,
    subject: input.subject || 'Maths',
    teacherId: input.teacherId,
    teacherName: input.teacherName,
    date: input.date,
    startTime: input.startTime,
    endTime: input.endTime,
    displayTime: input.displayTime || `${input.startTime} – ${input.endTime}`,
    maxCapacity: Math.max(1, Number(input.maxCapacity || 1)),
    isFreeDemo,
    price,
    meetLink: input.meetLink?.trim() || 'https://meet.google.com/new',
    cutoffHours: Number(input.cutoffHours ?? 2),
    active: input.active ?? true,
  };
  const idx = db.classSlots.findIndex((s) => s.id === id);
  if (idx >= 0) db.classSlots[idx] = record;
  else db.classSlots.unshift(record);
  await writeLocalDb(db);
  return record;
}

export async function deleteClassSlot(id: string): Promise<boolean> {
  const db = await readLocalDb();
  const before = db.classSlots.length;
  db.classSlots = db.classSlots.filter((s) => s.id !== id);
  if (db.classSlots.length === before) return false;
  await writeLocalDb(db);
  return true;
}

export function isWithinBookingCutoff(date: string, startTime: string, cutoffHours = 2): boolean {
  try {
    // Parse YYYY-MM-DD and HH:mm in local time
    const [year, month, day] = date.split('-').map(Number);
    const [hour, minute] = startTime.split(':').map(Number);
    const slotMs = new Date(year, month - 1, day, hour || 0, minute || 0, 0).getTime();
    return slotMs - Date.now() < cutoffHours * 60 * 60 * 1000;
  } catch {
    return false;
  }
}

export async function listClassBookings(filters?: {
  studentEmail?: string;
  studentPhone?: string;
  studentUserId?: string;
}): Promise<DbClassBooking[]> {
  const db = await readLocalDb();
  if (!filters?.studentEmail && !filters?.studentPhone && !filters?.studentUserId) {
    return db.classBookings;
  }
  const cleanEmail = filters.studentEmail?.trim().toLowerCase();
  const cleanPhone = filters.studentPhone?.replace(/\D/g, '').slice(-10);
  const cleanId = filters.studentUserId?.trim().toLowerCase();

  return db.classBookings.filter((b) => {
    if (cleanId && b.studentUserId.toLowerCase() === cleanId) return true;
    if (cleanEmail && b.studentEmail.toLowerCase() === cleanEmail) return true;
    if (cleanPhone && b.studentPhone.replace(/\D/g, '').slice(-10) === cleanPhone) return true;
    return false;
  });
}

export async function createClassBooking(input: {
  slotId: string;
  studentUserId: string;
  studentName: string;
  studentEmail: string;
  studentPhone: string;
  parentPhone: string;
  parentEmail?: string;
}): Promise<{ booking: DbClassBooking; order?: DbOrder }> {
  return withBookingLock(async () => {
    const db = await readLocalDb();
    const slot = db.classSlots.find((s) => s.id === input.slotId);
    if (!slot || !slot.active) {
      throw new Error('SLOT_UNAVAILABLE');
    }

    const activeForSlot = db.classBookings.filter(
      (b) => b.slotId === slot.id && b.status !== 'cancelled'
    );

    const normalizedEmail = input.studentEmail.trim().toLowerCase();
    const cleanPhone = input.studentPhone.replace(/\D/g, '').slice(-10) || input.studentPhone;
    const duplicate = activeForSlot.find(
      (b) =>
        b.studentEmail.toLowerCase() === normalizedEmail ||
        (cleanPhone.length >= 10 && b.studentPhone.replace(/\D/g, '').slice(-10) === cleanPhone)
    );
    if (duplicate) {
      throw new Error('ALREADY_BOOKED');
    }

    if (activeForSlot.length >= slot.maxCapacity) {
      throw new Error('SLOT_FULL');
    }

    const nowIso = new Date().toISOString();
    const bookingId = `bkg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const bookingCode = `BKG-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 899)}`;
    const isImmediateConfirm = slot.isFreeDemo || slot.price <= 0;

    let order: DbOrder | undefined;
    if (!isImmediateConfirm) {
      order = await createOrder({
        itemType: 'class_booking',
        customerName: input.studentName,
        customerPhone: cleanPhone,
        parentPhone: input.parentPhone,
        customerEmail: normalizedEmail,
        courseId: slot.courseId,
        bookingId,
        title: `Live Class Booking: ${slot.courseTitle} (${slot.date})`,
        details: {
          board: slot.board,
          classLevel: slot.classLevel,
          comboLabel: slot.subject,
          batchNo: slot.displayTime,
          slotId: slot.id,
          bookingCode,
        },
        totalAmount: slot.price,
      });
    }

    // Re-read db after possible createOrder write so we don't clobber order
    const freshDb = await readLocalDb();
    const freshActiveCount = freshDb.classBookings.filter(
      (b) => b.slotId === slot.id && b.status !== 'cancelled'
    ).length;
    if (freshActiveCount >= slot.maxCapacity) {
      throw new Error('SLOT_FULL');
    }

    const booking: DbClassBooking = {
      id: bookingId,
      bookingCode,
      slotId: slot.id,
      courseId: slot.courseId,
      courseTitle: slot.courseTitle,
      teacherId: slot.teacherId,
      teacherName: slot.teacherName,
      date: slot.date,
      startTime: slot.startTime,
      endTime: slot.endTime,
      displayTime: slot.displayTime,
      studentUserId: input.studentUserId,
      studentName: input.studentName.trim(),
      studentEmail: normalizedEmail,
      studentPhone: cleanPhone,
      parentPhone: input.parentPhone.replace(/\D/g, '').slice(-10) || input.parentPhone,
      parentEmail: input.parentEmail?.trim(),
      isFreeDemo: isImmediateConfirm,
      price: slot.price,
      orderId: order?.id,
      status: isImmediateConfirm ? 'confirmed' : 'pending_payment',
      meetLink: slot.meetLink,
      cutoffHours: slot.cutoffHours,
      emailSentToStudent: false,
      emailSentToParent: false,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    freshDb.classBookings.unshift(booking);
    await writeLocalDb(freshDb);

    // Ensure student details + parentPhone are saved for parent/admin dashboard
    await upsertPendingStudentDetails({
      studentName: booking.studentName,
      phone: booking.studentPhone,
      parentPhone: booking.parentPhone,
      email: booking.studentEmail,
      classLevel: slot.classLevel,
      board: slot.board,
      batchNo: 'Batch A1',
      subjects: [slot.subject],
      mode: 'online',
    });

    return { booking, order };
  });
}

export async function markBookingEmailsSent(
  bookingId: string,
  sentToStudent: boolean,
  sentToParent: boolean
): Promise<DbClassBooking | null> {
  const db = await readLocalDb();
  const idx = db.classBookings.findIndex((b) => b.id === bookingId);
  if (idx === -1) return null;
  db.classBookings[idx] = {
    ...db.classBookings[idx],
    emailSentToStudent: sentToStudent || db.classBookings[idx].emailSentToStudent,
    emailSentToParent: sentToParent || db.classBookings[idx].emailSentToParent,
  };
  await writeLocalDb(db);
  return db.classBookings[idx];
}

export async function rescheduleClassBooking(input: {
  bookingId: string;
  newSlotId: string;
  requesterIdentifier: string;
  isAdmin?: boolean;
}): Promise<DbClassBooking> {
  return withBookingLock(async () => {
    const db = await readLocalDb();
    const bIdx = db.classBookings.findIndex((b) => b.id === input.bookingId);
    if (bIdx === -1) throw new Error('BOOKING_NOT_FOUND');

    const booking = db.classBookings[bIdx];
    const reqNorm = input.requesterIdentifier.trim().toLowerCase();
    if (
      !input.isAdmin &&
      booking.studentEmail.toLowerCase() !== reqNorm &&
      booking.studentUserId.toLowerCase() !== reqNorm &&
      booking.studentPhone !== reqNorm.replace(/\D/g, '').slice(-10)
    ) {
      throw new Error('FORBIDDEN');
    }

    if (booking.status === 'cancelled') throw new Error('ALREADY_CANCELLED');
    if (isWithinBookingCutoff(booking.date, booking.startTime, booking.cutoffHours)) {
      throw new Error('CUTOFF_PASSED');
    }

    const newSlot = db.classSlots.find((s) => s.id === input.newSlotId && s.active);
    if (!newSlot) throw new Error('SLOT_UNAVAILABLE');
    if (isWithinBookingCutoff(newSlot.date, newSlot.startTime, newSlot.cutoffHours)) {
      throw new Error('CUTOFF_PASSED');
    }

    const newSlotActiveCount = db.classBookings.filter(
      (b) => b.slotId === newSlot.id && b.status !== 'cancelled'
    ).length;
    if (newSlotActiveCount >= newSlot.maxCapacity) {
      throw new Error('SLOT_FULL');
    }

    const updated: DbClassBooking = {
      ...booking,
      slotId: newSlot.id,
      courseId: newSlot.courseId,
      courseTitle: newSlot.courseTitle,
      teacherId: newSlot.teacherId,
      teacherName: newSlot.teacherName,
      date: newSlot.date,
      startTime: newSlot.startTime,
      endTime: newSlot.endTime,
      displayTime: newSlot.displayTime,
      meetLink: newSlot.meetLink,
      cutoffHours: newSlot.cutoffHours,
      updatedAt: new Date().toISOString(),
    };

    db.classBookings[bIdx] = updated;
    await writeLocalDb(db);
    return updated;
  });
}

export async function cancelClassBooking(input: {
  bookingId: string;
  requesterIdentifier: string;
  isAdmin?: boolean;
}): Promise<DbClassBooking> {
  return withBookingLock(async () => {
    const db = await readLocalDb();
    const bIdx = db.classBookings.findIndex((b) => b.id === input.bookingId);
    if (bIdx === -1) throw new Error('BOOKING_NOT_FOUND');

    const booking = db.classBookings[bIdx];
    const reqNorm = input.requesterIdentifier.trim().toLowerCase();
    if (
      !input.isAdmin &&
      booking.studentEmail.toLowerCase() !== reqNorm &&
      booking.studentUserId.toLowerCase() !== reqNorm &&
      booking.studentPhone !== reqNorm.replace(/\D/g, '').slice(-10)
    ) {
      throw new Error('FORBIDDEN');
    }

    if (booking.status === 'cancelled') return booking;
    if (!input.isAdmin && isWithinBookingCutoff(booking.date, booking.startTime, booking.cutoffHours)) {
      throw new Error('CUTOFF_PASSED');
    }

    const updated: DbClassBooking = {
      ...booking,
      status: 'cancelled',
      updatedAt: new Date().toISOString(),
    };
    db.classBookings[bIdx] = updated;
    await writeLocalDb(db);
    return updated;
  });
}

// ======================= EMAIL LOGS =======================

export async function recordEmailLog(input: Omit<DbEmailLog, 'id' | 'createdAt'>): Promise<DbEmailLog> {
  const db = await readLocalDb();
  const entry: DbEmailLog = {
    id: `mail-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  db.emailLogs.unshift(entry);
  await writeLocalDb(db);
  return entry;
}

export async function listEmailLogs(): Promise<DbEmailLog[]> {
  const db = await readLocalDb();
  return db.emailLogs;
}

// ======================= OWNER ADMIN CREDENTIALS =======================

export async function getAdminCredentialsStatus(): Promise<{
  configured: boolean;
  source: 'env' | 'db' | 'none';
}> {
  if (process.env.ADMIN_USERNAME && (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH)) {
    return { configured: true, source: 'env' };
  }
  const db = await readLocalDb();
  if (db.adminConfig?.username && db.adminConfig?.passwordHash) {
    return { configured: true, source: 'db' };
  }
  return { configured: false, source: 'none' };
}

export async function setupAdminCredentials(
  username: string,
  password: string
): Promise<{ username: string }> {
  const status = await getAdminCredentialsStatus();
  if (status.configured) {
    throw new Error('ADMIN_ALREADY_CONFIGURED');
  }
  const cleanUser = username.trim();
  if (cleanUser.length < 3) throw new Error('INVALID_USERNAME');
  if (password.length < 6) throw new Error('WEAK_PASSWORD');

  const db = await readLocalDb();
  db.adminConfig = {
    username: cleanUser,
    passwordHash: hashPassword(password),
    updatedAt: new Date().toISOString(),
  };
  await writeLocalDb(db);
  return { username: cleanUser };
}

export async function verifyAdminLogin(
  username: string,
  password: string
): Promise<{ ok: boolean; username?: string }> {
  const cleanUser = username.trim().toLowerCase();

  const envUser = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const envPass = process.env.ADMIN_PASSWORD;
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (envUser && (envPass || envHash)) {
    if (cleanUser !== envUser) return { ok: false };
    if (envHash && verifyPasswordHash(password, envHash)) {
      return { ok: true, username: process.env.ADMIN_USERNAME!.trim() };
    }
    if (envPass && password === envPass) {
      return { ok: true, username: process.env.ADMIN_USERNAME!.trim() };
    }
    return { ok: false };
  }

  const db = await readLocalDb();
  if (!db.adminConfig) return { ok: false };
  if (db.adminConfig.username.trim().toLowerCase() !== cleanUser) {
    return { ok: false };
  }
  if (!verifyPasswordHash(password, db.adminConfig.passwordHash)) {
    return { ok: false };
  }
  return { ok: true, username: db.adminConfig.username };
}

export async function updateAdminCredentials(input: {
  currentPassword: string;
  newUsername?: string;
  newPassword?: string;
}): Promise<{ username: string }> {
  const db = await readLocalDb();
  const currentUsername = process.env.ADMIN_USERNAME || db.adminConfig?.username || '';
  const check = await verifyAdminLogin(currentUsername, input.currentPassword);
  if (!check.ok) {
    throw new Error('INVALID_CURRENT_PASSWORD');
  }
  if (process.env.ADMIN_USERNAME && (process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD_HASH)) {
    throw new Error('MANAGED_BY_ENV');
  }

  const nextUser = (input.newUsername || db.adminConfig?.username || '').trim();
  if (nextUser.length < 3) throw new Error('INVALID_USERNAME');
  if (input.newPassword && input.newPassword.length < 6) throw new Error('WEAK_PASSWORD');

  db.adminConfig = {
    username: nextUser,
    passwordHash: input.newPassword
      ? hashPassword(input.newPassword)
      : db.adminConfig!.passwordHash,
    updatedAt: new Date().toISOString(),
  };
  await writeLocalDb(db);
  return { username: nextUser };
}
