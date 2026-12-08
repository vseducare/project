import { NextRequest } from 'next/server';
import {
  listOrders,
  listDoubts,
  listAttendance,
  listLiveClasses,
  listClassBookings,
  getHomeworkList,
} from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const studentName = request.nextUrl.searchParams.get('student') || 'Aarav Sharma';
    const phone = request.nextUrl.searchParams.get('phone') || undefined;
    const userId = request.nextUrl.searchParams.get('userId') || undefined;

    const [orders, doubts, attendance, liveClasses, allBookings, homework] = await Promise.all([
      listOrders(),
      listDoubts(),
      listAttendance({ phone, userId }),
      listLiveClasses(),
      listClassBookings({ studentPhone: phone, studentUserId: userId }),
      getHomeworkList(),
    ]);

    const wardBookings = allBookings.filter((b) => {
      if (userId && b.studentUserId === userId) return true;
      if (
        phone &&
        (b.studentPhone.slice(-10) === phone.slice(-10) ||
          b.parentPhone.slice(-10) === phone.slice(-10))
      )
        return true;
      return b.studentName.toLowerCase() === studentName.toLowerCase();
    });

    const latestOrder =
      orders.find(
        (o) =>
          o.itemType === 'course' &&
          ((userId && o.studentUserId === userId) ||
            (phone && o.customerPhone.slice(-10) === phone.slice(-10)) ||
            o.customerName.toLowerCase() === studentName.toLowerCase())
      ) || orders[0];

    const isSampleAttendance = attendance.length === 0;
    const effectiveAttendance = !isSampleAttendance
      ? attendance.map((log) => ({
          ...log,
          punctuality: log.status === 'Present' || log.status === 'In Class' ? 'On Time' : 'Absent',
          faculty: 'V.S. Sir',
        }))
      : [
          {
            id: 'att-sample-1',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Mathematics',
            topic: 'Quadratic Equations: Discriminant & Roots',
            date: '04-Dec-2026',
            joinedTimeDisplay: '05:29 PM',
            leftTimeDisplay: '07:01 PM',
            durationMinutes: 92,
            status: 'Present',
            punctuality: '1m Early',
            faculty: 'V.S. Sir',
          },
          {
            id: 'att-sample-2',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Science',
            topic: 'Light: Concave & Convex Mirror Ray Diagrams',
            date: '03-Dec-2026',
            joinedTimeDisplay: '04:01 PM',
            leftTimeDisplay: '05:30 PM',
            durationMinutes: 89,
            status: 'Present',
            punctuality: 'On Time',
            faculty: 'Dr. Ananya Roy',
          },
          {
            id: 'att-sample-3',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Mathematics',
            topic: 'Trigonometric Identities & Board Proofs',
            date: '01-Dec-2026',
            joinedTimeDisplay: '05:30 PM',
            leftTimeDisplay: '07:00 PM',
            durationMinutes: 90,
            status: 'Present',
            punctuality: 'On Time',
            faculty: 'V.S. Sir',
          },
          {
            id: 'att-sample-4',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Social Science',
            topic: 'Rise of Nationalism in Europe (Timeline)',
            date: '29-Nov-2026',
            joinedTimeDisplay: '04:00 PM',
            leftTimeDisplay: '05:28 PM',
            durationMinutes: 88,
            status: 'Present',
            punctuality: 'On Time',
            faculty: 'Meera Kapoor',
          },
          {
            id: 'att-sample-5',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Science',
            topic: 'Chemical Equations & Redox Reactions',
            date: '27-Nov-2026',
            joinedTimeDisplay: '—',
            leftTimeDisplay: '—',
            durationMinutes: 0,
            status: 'Absent',
            punctuality: 'Recording Shared',
            faculty: 'Dr. Ananya Roy',
          },
          {
            id: 'att-sample-6',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Mathematics',
            topic: 'Arithmetic Progressions (Nth Term & Sum)',
            date: '25-Nov-2026',
            joinedTimeDisplay: '05:28 PM',
            leftTimeDisplay: '07:00 PM',
            durationMinutes: 92,
            status: 'Present',
            punctuality: '2m Early',
            faculty: 'V.S. Sir',
          },
          {
            id: 'att-sample-7',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Science',
            topic: 'Electricity: Ohm Law & Series-Parallel',
            date: '23-Nov-2026',
            joinedTimeDisplay: '04:02 PM',
            leftTimeDisplay: '05:31 PM',
            durationMinutes: 89,
            status: 'Present',
            punctuality: 'On Time',
            faculty: 'Dr. Ananya Roy',
          },
          {
            id: 'att-sample-8',
            studentUserId: userId || 'VSE-1042',
            studentName,
            studentPhone: phone || '8285568840',
            classLevel: 10,
            batchNo: 'Batch A1',
            subject: 'Mathematics',
            topic: 'Coordinate Geometry Distance Formula',
            date: '21-Nov-2026',
            joinedTimeDisplay: '05:30 PM',
            leftTimeDisplay: '07:00 PM',
            durationMinutes: 90,
            status: 'Present',
            punctuality: 'On Time',
            faculty: 'V.S. Sir',
          },
        ];

    const presentLogs = effectiveAttendance.filter(
      (a) => a.status === 'Present' || a.status === 'In Class'
    );
    const totalMinutes = effectiveAttendance.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
    const avgDurationMinutes =
      presentLogs.length > 0 ? Math.round(totalMinutes / presentLogs.length) : 0;
    const attendancePct =
      effectiveAttendance.length > 0
        ? Math.round((presentLogs.length / effectiveAttendance.length) * 100)
        : 96;

    const subjectAttendanceMap = new Map<string, { total: number; present: number; minutes: number }>();
    for (const log of effectiveAttendance) {
      const sub = log.subject || 'Mathematics';
      const prev = subjectAttendanceMap.get(sub) || { total: 0, present: 0, minutes: 0 };
      subjectAttendanceMap.set(sub, {
        total: prev.total + 1,
        present: prev.present + (log.status === 'Present' || log.status === 'In Class' ? 1 : 0),
        minutes: prev.minutes + (log.durationMinutes || 0),
      });
    }

    const subjectAttendance = Array.from(subjectAttendanceMap.entries()).map(([subject, stat]) => ({
      subject,
      sessions: stat.total,
      present: stat.present,
      minutes: stat.minutes,
      ratePct: stat.total > 0 ? Math.round((stat.present / stat.total) * 100) : 100,
    }));

    const weeklyTests = [
      {
        id: 'wt-1',
        title: 'Quadratic Equations & Roots Test',
        subject: 'Mathematics',
        date: '02-Dec-2026',
        marksObtained: 37,
        totalMarks: 40,
        highestMarks: 39,
        percentage: 93,
        batchAverage: 76,
        rank: '2nd in Batch',
        accuracyPct: 93,
        timeTaken: '41 / 45 mins',
        remark: 'Strong step-by-step discriminant work.',
        teacherFeedback:
          'Accurate framing of word problems into quadratic equations. Minor sign slip in Q7.',
        topicBreakdown: [
          { topic: 'Discriminant & Nature of Roots', scored: 16, maxMarks: 16 },
          { topic: 'Quadratic Word Problems', scored: 13, maxMarks: 14 },
          { topic: 'Factorization & Proofs', scored: 8, maxMarks: 10 },
        ],
      },
      {
        id: 'wt-2',
        title: 'Light: Reflection & Refraction',
        subject: 'Science',
        date: '25-Nov-2026',
        marksObtained: 44,
        totalMarks: 50,
        highestMarks: 48,
        percentage: 88,
        batchAverage: 74,
        rank: '3rd in Batch',
        accuracyPct: 88,
        timeTaken: '52 / 60 mins',
        remark: 'Accurate ray diagrams and sign convention.',
        teacherFeedback:
          'Neat concave/convex lens diagrams with arrows. Practice refractive index numericals.',
        topicBreakdown: [
          { topic: 'Mirror Formula Numericals', scored: 18, maxMarks: 20 },
          { topic: 'Ray Diagrams & Image Rules', scored: 15, maxMarks: 15 },
          { topic: 'Snell Law & Refractive Index', scored: 11, maxMarks: 15 },
        ],
      },
      {
        id: 'wt-3',
        title: 'Trigonometry Identities Drill',
        subject: 'Mathematics',
        date: '18-Nov-2026',
        marksObtained: 26,
        totalMarks: 30,
        highestMarks: 29,
        percentage: 87,
        batchAverage: 71,
        rank: '4th in Batch',
        accuracyPct: 87,
        timeTaken: '33 / 35 mins',
        remark: 'Good speed in proof questions.',
        teacherFeedback:
          'All LHS = RHS identity conversions were crisp. Show identity formulas explicitly for full board credit.',
        topicBreakdown: [
          { topic: 'Trigonometric Ratios Table', scored: 10, maxMarks: 10 },
          { topic: 'Pythagorean Identity Proofs', scored: 11, maxMarks: 12 },
          { topic: 'Heights & Distances', scored: 5, maxMarks: 8 },
        ],
      },
      {
        id: 'wt-4',
        title: 'Nationalism & Civics Unit Quiz',
        subject: 'Social Science',
        date: '11-Nov-2026',
        marksObtained: 21,
        totalMarks: 25,
        highestMarks: 24,
        percentage: 84,
        batchAverage: 72,
        rank: '5th in Batch',
        accuracyPct: 84,
        timeTaken: '27 / 30 mins',
        remark: 'Clear structured 5-mark answers.',
        teacherFeedback:
          'Bullet-point NCERT keywords well highlighted. Review 1848 European treaties dates.',
        topicBreakdown: [
          { topic: 'French Revolution & Europe', scored: 9, maxMarks: 10 },
          { topic: 'Power Sharing & Federalism', scored: 8, maxMarks: 10 },
          { topic: 'Map & Timeline MCQs', scored: 4, maxMarks: 5 },
        ],
      },
      {
        id: 'wt-5',
        title: 'Electricity & Circuits Numericals',
        subject: 'Science',
        date: '04-Nov-2026',
        marksObtained: 33,
        totalMarks: 40,
        highestMarks: 38,
        percentage: 83,
        batchAverage: 70,
        rank: '5th in Batch',
        accuracyPct: 83,
        timeTaken: '44 / 45 mins',
        remark: 'Good parallel resistor simplification.',
        teacherFeedback:
          'Correct unit conversions (kWh to Joules). Double-check heating effect power formula steps.',
        topicBreakdown: [
          { topic: 'Ohm Law & Resistance', scored: 14, maxMarks: 15 },
          { topic: 'Series & Parallel Networks', scored: 12, maxMarks: 15 },
          { topic: 'Electric Power & Heating', scored: 7, maxMarks: 10 },
        ],
      },
      {
        id: 'wt-6',
        title: 'Polynomials & Linear Equations Diagnostic',
        subject: 'Mathematics',
        date: '28-Oct-2026',
        marksObtained: 24,
        totalMarks: 30,
        highestMarks: 28,
        percentage: 80,
        batchAverage: 68,
        rank: '6th in Batch',
        accuracyPct: 80,
        timeTaken: '34 / 35 mins',
        remark: 'Baseline test showing strong fundamentals.',
        teacherFeedback:
          'Solid start to the term. Focus on graphical intersection precision and elimination checks.',
        topicBreakdown: [
          { topic: 'Zeroes & Coefficients', scored: 9, maxMarks: 10 },
          { topic: 'Pair of Linear Equations', scored: 10, maxMarks: 12 },
          { topic: 'Word Problem Modeling', scored: 5, maxMarks: 8 },
        ],
      },
    ];

    const subjectScoreBuckets = new Map<string, { sumPct: number; sumBatch: number; count: number }>();
    for (const t of weeklyTests) {
      const prev = subjectScoreBuckets.get(t.subject) || { sumPct: 0, sumBatch: 0, count: 0 };
      subjectScoreBuckets.set(t.subject, {
        sumPct: prev.sumPct + t.percentage,
        sumBatch: prev.sumBatch + t.batchAverage,
        count: prev.count + 1,
      });
    }
    const subjectScores = Array.from(subjectScoreBuckets.entries()).map(([subject, b]) => {
      const avg = Math.round(b.sumPct / b.count);
      const batchAvg = Math.round(b.sumBatch / b.count);
      const diff = avg - batchAvg;
      return {
        subject,
        averagePct: avg,
        batchAvgPct: batchAvg,
        delta: `${diff >= 0 ? '+' : ''}${diff}% vs batch`,
        testsCount: b.count,
      };
    });

    const averageScorePct = Math.round(
      weeklyTests.reduce((acc, t) => acc + t.percentage, 0) / weeklyTests.length
    );
    const scoreTrend = [...weeklyTests]
      .reverse()
      .map((t) => ({ id: t.id, label: t.date.slice(0, 6), subject: t.subject, percentage: t.percentage }));

    const assignmentsGiven = homework.map((hw) => ({
      id: hw.id,
      subject: hw.subject,
      title: hw.title,
      dueDate: hw.dueDate.replace(/^Submitted\s+/i, 'Assigned '),
      questionsCount: hw.questionsCount,
    }));

    return Response.json({
      studentName,
      feeStatus: latestOrder
        ? {
            currentMonth: 'Current Cycle',
            status: latestOrder.paymentStatus === 'completed' ? 'Paid' : 'Pending Verification',
            amount: latestOrder.totalAmount,
            dueDate: latestOrder.paymentStatus === 'completed' ? 'Paid' : 'Awaiting Webhook',
            receiptId: latestOrder.invoiceNumber || latestOrder.orderReference,
          }
        : {
            currentMonth: 'Current Cycle',
            status: 'Paid',
            amount: 2120,
            dueDate: 'Paid',
            receiptId: 'INV-2026-8419',
          },
      attendance: effectiveAttendance,
      attendanceSummary: {
        isSample: isSampleAttendance,
        attendancePct,
        sessionsLogged: effectiveAttendance.length,
        presentSessions: presentLogs.length,
        totalMinutes,
        avgDurationMinutes,
        subjectAttendance,
      },
      scoreSummary: {
        isSample: true,
        averageScorePct,
        improvementDelta: '+13% growth since Oct',
        testsTaken: weeklyTests.length,
        highestScorePct: Math.max(...weeklyTests.map((t) => t.percentage)),
        subjectScores,
        scoreTrend,
        weeklyTests,
      },
      assignmentsGivenCount: assignmentsGiven.length,
      assignmentsGiven,
      liveClasses,
      wardBookings,
      totalDoubtsCount: doubts.length,
    });
  } catch {
    return Response.json({ error: 'Failed to load parent portal data.' }, { status: 500 });
  }
}
