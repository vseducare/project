import {
  ComboOption,
  NoteItem,
  DoubtThread,
  StudentWardProfile,
  BatchAnnouncement,
  BoardType,
  ClassLevel,
  BatchMode,
  SubjectName,
} from '@/types';

export const COMBOS_DATA: ComboOption[] = [
  {
    key: 'maths',
    number: 1,
    label: 'Maths Only',
    subjects: ['Maths'],
    description: 'Concepts, NCERT & Board question practice.',
    monthlyBasePrice: 1299,
  },
  {
    key: 'science',
    number: 2,
    label: 'Science Only',
    subjects: ['Science'],
    description: 'Core concepts, diagrams & numericals.',
    monthlyBasePrice: 1399,
  },
  {
    key: 'social_science',
    number: 3,
    label: 'Social Science Only',
    subjects: ['Social Science'],
    description: 'Timeline charts, maps & scoring answers.',
    monthlyBasePrice: 999,
  },
  {
    key: 'math_social',
    number: 4,
    label: 'Math + Social Science',
    subjects: ['Maths', 'Social Science'],
    description: 'Balanced quantitative & humanities prep.',
    monthlyBasePrice: 2099,
  },
  {
    key: 'science_social',
    number: 5,
    label: 'Science + Social Science',
    subjects: ['Science', 'Social Science'],
    description: 'Complete theory & science revision.',
    monthlyBasePrice: 2199,
  },
  {
    key: 'math_science',
    number: 6,
    label: 'Math + Science',
    subjects: ['Maths', 'Science'],
    description: 'Most popular STEM foundation combo.',
    monthlyBasePrice: 2499,
    popular: true,
    badge: 'Popular',
  },
  {
    key: 'math_science_social',
    number: 7,
    label: 'Math + Science + Social Science',
    subjects: ['Maths', 'Science', 'Social Science'],
    description: 'All 3 core subjects covered. Best value.',
    monthlyBasePrice: 2999,
    popular: true,
    badge: 'Best Value',
  },
];

export const PER_SUBJECT_FEES: Record<ClassLevel, { online: number; offline: number }> = {
  6: { online: 900, offline: 2100 },
  7: { online: 1000, offline: 2200 },
  8: { online: 1300, offline: 2300 },
  9: { online: 2400, offline: 1400 },
  10: { online: 1500, offline: 2500 },
  11: { online: 3000, offline: 3000 },
  12: { online: 3500, offline: 3500 },
};

export const calculateSubjectPricing = (
  subjects: SubjectName[],
  classLevel: ClassLevel,
  _board: BoardType,
  mode: BatchMode
) => {
  const validSubjects = subjects.filter((s) =>
    classLevel >= 11 ? s === 'Maths' : s === 'Maths' || s === 'Science'
  );
  if (validSubjects.length === 0) {
    return {
      monthly: 0,
      comboLabel: 'No subject selected',
      savingsText: 'Select at least one subject',
    };
  }

  const classRates = PER_SUBJECT_FEES[classLevel] || PER_SUBJECT_FEES[10];
  const perSubject = mode === 'online' ? classRates.online : classRates.offline;
  const totalMonthly = perSubject * validSubjects.length;

  return {
    monthly: totalMonthly,
    comboLabel: validSubjects.join(' + '),
    savingsText: `₹${perSubject.toLocaleString('en-IN')}/subject (${mode === 'online' ? 'Online Google Meet' : 'Offline Classroom'})`,
  };
};

export const BATCH_BANNER_SLIDES = [
  {
    id: 'slide-test-series',
    tag: 'WEEKLY TEST SERIES',
    title: 'Class 10th',
    titleAccent: 'Test Series',
    description: 'Mathematics & Science • Online & Offline (K 1006, GVC) • Chapter-Wise & Full Syllabus Tests with Detailed Solutions.',
    startDate: 'Enroll Now',
    badge: 'CLASS 10th',
    image: '/images/test-series-banner.jpg',
    classLevel: 10 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
  },
  {
    id: 'slide-1',
    tag: 'LIVE BATCH ALERT',
    title: 'Class 10',
    titleAccent: 'Board Booster',
    description: '90-day focused preparation with chapter revision, weekly tests, and personal feedback.',
    startDate: 'Starts 15 April',
    badge: 'CLASSES 6–12',
    image: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?auto=format&fit=crop&w=900&q=80',
    classLevel: 10 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
  },
  {
    id: 'slide-2',
    tag: 'NEW ADMISSIONS OPEN',
    title: 'Class 12',
    titleAccent: 'Maths Mastery',
    description: 'Master Calculus, Vectors & 3D Geometry with board exam repeated questions and weekly doubt desk.',
    startDate: 'Starts 18 April',
    badge: 'CLASS 12',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=80',
    classLevel: 12 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths'] as SubjectName[],
  },
  {
    id: 'slide-3',
    tag: 'FOUNDATION SPECIAL',
    title: 'Class 9',
    titleAccent: 'Concept Sprint',
    description: 'Complete Maths, Science & SST coverage with personal doubt sessions by Sir on Google Meet.',
    startDate: 'Starts 22 April',
    badge: 'CLASS 9',
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=900&q=80',
    classLevel: 9 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
  },
];

export const POPULAR_BATCHES_LIST = [
  {
    id: 'batch-1',
    title: 'Class 6–8 Foundation',
    subtitle: 'Maths + Science',
    classLevel: 7 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
    iconType: 'tablet',
  },
  {
    id: 'batch-2',
    title: 'Class 9 Complete',
    subtitle: 'All three subjects',
    classLevel: 9 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths', 'Science', 'Social Science'] as SubjectName[],
    iconType: 'sparkles',
  },
  {
    id: 'batch-3',
    title: 'Class 10 Boards',
    subtitle: 'Revision + weekly tests',
    classLevel: 10 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
    iconType: 'trending',
  },
  {
    id: 'batch-4',
    title: 'ICSE Focus Batch',
    subtitle: 'Classes 8–10',
    classLevel: 10 as ClassLevel,
    board: 'ICSE' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
    iconType: 'monitor',
  },
  {
    id: 'batch-5',
    title: 'Class 11–12 Maths',
    subtitle: 'Concepts + problem solving',
    classLevel: 12 as ClassLevel,
    board: 'CBSE' as BoardType,
    subjects: ['Maths'] as SubjectName[],
    iconType: 'calendar',
  },
  {
    id: 'batch-6',
    title: 'International Board Batch',
    subtitle: 'Cambridge IGCSE & IB MYP',
    classLevel: 8 as ClassLevel,
    board: 'International' as BoardType,
    subjects: ['Maths', 'Science'] as SubjectName[],
    iconType: 'users',
  },
];

export const NOTES_CATALOG: NoteItem[] = [
  {
    id: 'note-m10',
    title: 'Class 10 Maths Handwritten Notes & Formulas',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Maths',
    chaptersCount: 14,
    pages: 140,
    price: 249,
    originalPrice: 599,
    rating: 4.9,
    downloadsCount: 1420,
    highlights: [
      'Color-coded formula cheat sheet',
      'Important theorems step-by-step',
      'Past 10-year repeated questions',
    ],
    previewPages: [
      'Trigonometry value memory chart',
      'Triangles: BPT Theorem proof',
      'Quadratic equations nature of roots',
    ],
    sampleQuestion: 'Prove that √5 is irrational using contradiction method.',
  },
  {
    id: 'note-s10',
    title: 'Class 10 Science Illustrated Notes & Mind Maps',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Science',
    chaptersCount: 13,
    pages: 165,
    price: 279,
    originalPrice: 699,
    rating: 5.0,
    downloadsCount: 1890,
    highlights: [
      'Ray diagrams with sign conventions',
      'Balanced equations & reaction colors',
      'Neat labelled Biology diagrams',
    ],
    previewPages: [
      'Ray diagrams for Concave & Convex lenses',
      'Chemical equations with catalyst markers',
      'Heart double circulation flow chart',
    ],
    sampleQuestion: 'Trace the path of blood circulation in the human heart with a diagram.',
  },
  {
    id: 'note-sst10',
    title: 'Class 10 Social Science Timeline & Map Guide',
    board: 'CBSE',
    classLevel: 10,
    subject: 'Social Science',
    chaptersCount: 18,
    pages: 150,
    price: 199,
    originalPrice: 499,
    rating: 4.8,
    downloadsCount: 980,
    highlights: [
      'Chronological history timelines',
      'High-scoring 5-mark answer points',
      'Printable board map pointers',
    ],
    previewPages: [
      'Nationalism in India movement timeline',
      'Major soil types and river dams map',
      'Economics: Sectors of Indian economy summary',
    ],
    sampleQuestion: 'Explain why the Non-Cooperation Movement slowed down in cities.',
  },
  {
    id: 'note-icse9',
    title: 'Class 9 ICSE Maths & Science Core Notes',
    board: 'ICSE',
    classLevel: 9,
    subject: 'Maths',
    chaptersCount: 15,
    pages: 160,
    price: 299,
    originalPrice: 699,
    rating: 4.9,
    downloadsCount: 610,
    highlights: [
      'Selina Concise Maths key steps',
      'Physics Laws of motion numericals',
      'Chemistry gas laws graphs',
    ],
    previewPages: [
      'Compound interest shortcuts',
      'Archimedes principle & floatation rules',
    ],
    sampleQuestion: 'Calculate pressure exerted by a fluid column of height 2m and density 1000 kg/m³.',
  },
];

export const MOCK_STUDENTS_DATA: Record<string, StudentWardProfile> = {
  'VSE-2026-A1': {
    wardId: 'VSE-2026-A1',
    studentName: 'Rohan Sharma',
    parentName: 'Mrs. Sharma',
    parentPhone: '9876543210',
    classLevel: 9,
    board: 'CBSE',
    enrolledCombo: 'Math + Science + Social Science',
    batchMode: 'online',
    batchTiming: '5:00 PM – 6:30 PM (Mon to Fri)',
    attendanceRate: 92,
    averageScore: 84,
    assignmentsCompletedRate: 89,
    teacherMessage:
      'Rohan has shown consistent improvement in Science and Maths. Keep reviewing formula notes.',
    attendance: [
      {
        date: '11-Nov-2026',
        day: 'Wed',
        status: 'Present',
        timeAttended: '05:00 PM – 06:30 PM',
        duration: '90 mins',
        platform: 'Google Meet (Live)',
        notes: 'Full attendance. Answered quizzes.',
      },
      {
        date: '10-Nov-2026',
        day: 'Tue',
        status: 'Present',
        timeAttended: '05:02 PM – 06:30 PM',
        duration: '88 mins',
        platform: 'Google Meet (Live)',
        notes: 'Active in class.',
      },
      {
        date: '08-Nov-2026',
        day: 'Sun',
        status: 'Absent',
        timeAttended: '—',
        duration: '0 mins',
        notes: 'Absent (School function). Recording sent.',
      },
      {
        date: '07-Nov-2026',
        day: 'Sat',
        status: 'Present',
        timeAttended: '04:00 PM – 05:30 PM',
        duration: '90 mins',
        platform: 'Google Meet (Live)',
        notes: 'Attended weekly test.',
      },
    ],
    tests: [
      {
        id: 't-1',
        title: 'Surface Areas & Volumes Test',
        subject: 'Maths',
        date: '07-Nov-2026',
        marksObtained: 38,
        totalMarks: 40,
        percentage: 95,
        classAverage: 30,
        highestMarks: 40,
        rank: '2nd in Batch',
        feedback: 'Excellent work. Accurate calculations.',
      },
      {
        id: 't-2',
        title: 'Electricity & Circuits Test',
        subject: 'Science',
        date: '31-Oct-2026',
        marksObtained: 46,
        totalMarks: 50,
        percentage: 92,
        classAverage: 36,
        highestMarks: 48,
        rank: '3rd in Batch',
        feedback: 'Neat circuit diagrams.',
      },
    ],
    assignments: [
      {
        id: 'a-1',
        title: 'Quadratic Equations Worksheet 10',
        subject: 'Maths',
        dueDate: '10-Nov-2026',
        submittedOn: '09-Nov-2026 09:15 PM',
        status: 'Submitted',
        score: '10 / 10',
        remarks: 'Correct solutions.',
      },
      {
        id: 'a-2',
        title: 'Light Refraction Diagram Sheet',
        subject: 'Science',
        dueDate: '14-Nov-2026',
        status: 'Pending',
        remarks: 'Due in 3 days.',
      },
    ],
  },
  'VSE-2026-B4': {
    wardId: 'VSE-2026-B4',
    studentName: 'Priya Iyer',
    parentName: 'Ramesh Iyer',
    parentPhone: '9845012345',
    classLevel: 10,
    board: 'ICSE',
    enrolledCombo: 'Math + Science',
    batchMode: 'offline',
    batchTiming: '4:00 PM – 5:30 PM (Tue-Thu-Sat)',
    attendanceRate: 98,
    averageScore: 94,
    assignmentsCompletedRate: 100,
    teacherMessage: 'Priya is performing at top rank in the class.',
    attendance: [
      {
        date: '10-Nov-2026',
        day: 'Tue',
        status: 'Present',
        timeAttended: '03:58 PM – 05:32 PM',
        duration: '94 mins',
        platform: 'Offline Center',
        notes: 'Present at Center Desk #4.',
      },
      {
        date: '07-Nov-2026',
        day: 'Sat',
        status: 'Present',
        timeAttended: '04:00 PM – 05:30 PM',
        duration: '90 mins',
        platform: 'Offline Center',
        notes: 'Submitted homework.',
      },
    ],
    tests: [
      {
        id: 't-21',
        title: 'Compound Interest Test',
        subject: 'Maths',
        date: '08-Nov-2026',
        marksObtained: 49,
        totalMarks: 50,
        percentage: 98,
        classAverage: 37,
        highestMarks: 50,
        rank: '1st in Batch',
        feedback: 'Top score in the batch.',
      },
    ],
    assignments: [
      {
        id: 'a-21',
        title: 'Selina Chapter 8 Practice Questions',
        subject: 'Maths',
        dueDate: '09-Nov-2026',
        submittedOn: '08-Nov-2026 05:00 PM',
        status: 'Submitted',
        score: '10 / 10',
        remarks: 'Clean steps.',
      },
    ],
  },
};

export interface CatalogCourse {
  id: string;
  code: string;
  title: string;
  board: BoardType;
  classLevel: ClassLevel;
  subjects: SubjectName[];
  mode: BatchMode;
  monthlyPrice: number;
  sessionPrice: number;
  batchTiming: string;
  seatsLeft: number;
  demoPreview: string;
  highlights: string[];
}

export const COURSE_CATALOG: CatalogCourse[] = [
  {
    id: '12',
    code: 'COURSE-12',
    title: 'Class 12 CBSE Maths Mastery',
    board: 'CBSE',
    classLevel: 12,
    subjects: ['Maths'],
    mode: 'online',
    monthlyPrice: 1600,
    sessionPrice: 299,
    batchTiming: '',
    seatsLeft: 4,
    demoPreview: 'Free Demo Class Available',
    highlights: ['NCERT Book', 'Worksheet of Each Chapter', 'Weekly Tests'],
  },
  {
    id: '10',
    code: 'COURSE-10',
    title: 'Class 10 CBSE Board Booster (Maths + Science)',
    board: 'CBSE',
    classLevel: 10,
    subjects: ['Maths', 'Science'],
    mode: 'online',
    monthlyPrice: 2660,
    sessionPrice: 249,
    batchTiming: '',
    seatsLeft: 3,
    demoPreview: 'Free Demo Class Available',
    highlights: ['NCERT Book', 'Worksheet of Each Chapter', 'Weekly Tests'],
  },
  {
    id: '5',
    code: 'COURSE-5',
    title: 'Class 9 Foundation Sprint (Maths + Science)',
    board: 'CBSE',
    classLevel: 9,
    subjects: ['Maths', 'Science'],
    mode: 'online',
    monthlyPrice: 2660,
    sessionPrice: 199,
    batchTiming: '',
    seatsLeft: 6,
    demoPreview: 'Free Demo Class Available',
    highlights: ['NCERT Book', 'Worksheet of Each Chapter', 'Weekly Tests', '8-Student Batch'],
  },
  {
    id: '8',
    code: 'COURSE-8',
    title: 'Class 8 ICSE (Maths + Science)',
    board: 'ICSE',
    classLevel: 8,
    subjects: ['Maths', 'Science'],
    mode: 'online',
    monthlyPrice: 2570,
    sessionPrice: 199,
    batchTiming: '',
    seatsLeft: 5,
    demoPreview: 'Free Demo Class Available',
    highlights: ['ML Aggarwal', 'Step-Marking Practice', 'Personal Homework Feedback'],
  },
];

export function findCatalogCourse(courseId?: string | null): CatalogCourse {
  if (!courseId) return COURSE_CATALOG[0];
  return (
    COURSE_CATALOG.find(
      (c) => c.id === courseId || c.code.toLowerCase() === courseId.toLowerCase()
    ) || COURSE_CATALOG[0]
  );
}
