'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { COURSE_CATALOG, type CatalogCourse } from '@/data/mockData';
import { SITE_CONFIG } from '@/lib/siteConfig';
import {
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
  Users,
  Video,
  Mail,
  Loader2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';

interface AvailableSlot {
  id: string;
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
  displayTime: string;
  maxCapacity: number;
  remainingSeats: number;
  isFreeDemo: boolean;
  price: number;
  meetLink: string;
}

interface BookingResponse {
  id: string;
  bookingCode: string;
  courseTitle: string;
  teacherName: string;
  date: string;
  displayTime: string;
  isFreeDemo: boolean;
  price: number;
  status: 'pending_payment' | 'confirmed' | 'cancelled';
  meetLink: string;
  emailSentToStudent: boolean;
  emailSentToParent: boolean;
}

interface PendingOrder {
  id: string;
  orderReference: string;
  totalAmount: number;
}

function BookClassContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isAuthLoading, completeProfile } = useAuth();

  const initialCourseId = searchParams.get('courseId') || COURSE_CATALOG[0].id;
  const [selectedCourseId, setSelectedCourseId] = useState(initialCourseId);
  const [courses, setCourses] = useState<CatalogCourse[]>(COURSE_CATALOG);
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [loadingSlots, setLoadingSlots] = useState(true);

  // Student & parent confirmation fields
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [bookingResult, setBookingResult] = useState<BookingResponse | null>(null);
  const [pendingOrder, setPendingOrder] = useState<PendingOrder | null>(null);
  const [utr, setUtr] = useState('');
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      const next = `${window.location.pathname}${window.location.search}`;
      window.location.href = `/login?next=${encodeURIComponent(next)}`;
    }
  }, [isAuthLoading, isAuthenticated]);

  useEffect(() => {
    if (user) {
      setStudentName((prev) => prev || user.studentName || user.name || '');
      setStudentPhone((prev) => prev || user.phone || '');
      setParentPhone((prev) => prev || user.parentPhone || '');
      setParentEmail((prev) => prev || user.parentEmail || '');
    }
  }, [user]);

  const loadSlots = useCallback(async (courseId: string) => {
    setLoadingSlots(true);
    try {
      const res = await fetch(`/api/slots?courseId=${encodeURIComponent(courseId)}`, {
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as {
          slots?: AvailableSlot[];
          courses?: CatalogCourse[];
        };
        const list = data.slots || [];
        setSlots(list);
        if (data.courses && data.courses.length > 0) setCourses(data.courses);
        if (list.length > 0) {
          setSelectedDate(list[0].date);
          setSelectedSlotId(list[0].id);
        } else {
          setSelectedDate('');
          setSelectedSlotId('');
        }
      }
    } catch {
      // Ignore
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    loadSlots(selectedCourseId);
  }, [selectedCourseId, loadSlots]);

  const uniqueDates = Array.from(new Set(slots.map((s) => s.date)));
  const slotsForDate = slots.filter((s) => !selectedDate || s.date === selectedDate);
  const activeSlot = slots.find((s) => s.id === selectedSlotId) || slotsForDate[0];

  const handleBookSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!activeSlot) {
      setErrorMsg('Please select an available date and time slot.');
      return;
    }

    const cleanStudent = studentPhone.replace(/\D/g, '').slice(-10);
    const cleanParent = parentPhone.replace(/\D/g, '').slice(-10);
    if (studentName.trim().length < 2 || cleanStudent.length < 10 || cleanParent.length < 10) {
      setErrorMsg('Student Name, Student Phone, and Parent Phone are all required.');
      return;
    }

    setSubmitting(true);
    try {
      if (!user?.profileCompleted || !user?.parentPhone) {
        await completeProfile({
          name: studentName.trim(),
          studentPhone: cleanStudent,
          parentPhone: cleanParent,
          parentEmail: parentEmail.trim() || undefined,
        });
      }

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotId: activeSlot.id,
          studentName: studentName.trim(),
          studentPhone: cleanStudent,
          parentPhone: cleanParent,
          parentEmail: parentEmail.trim() || undefined,
        }),
      });
      const data = (await res.json()) as {
        booking?: BookingResponse;
        order?: PendingOrder;
        error?: string;
      };
      if (!res.ok || !data.booking) {
        setErrorMsg(data.error || 'Could not book slot.');
      } else {
        setBookingResult(data.booking);
        setPendingOrder(data.order || null);
        await loadSlots(selectedCourseId);
      }
    } catch {
      setErrorMsg('Network error booking class slot.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPaidBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingOrder) return;
    setErrorMsg('');
    if (utr.trim().length < 4) {
      setErrorMsg('Please enter your UPI UTR / Transaction ID.');
      return;
    }
    setVerifyingPayment(true);
    try {
      const res = await fetch('/api/payments/confirm-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: pendingOrder.id, utr: utr.trim() }),
      });
      const data = (await res.json()) as {
        verified?: boolean;
        booking?: BookingResponse;
        error?: string;
      };
      if (!res.ok || !data.verified || !data.booking) {
        setErrorMsg(data.error || 'Webhook verification failed.');
      } else {
        setBookingResult(data.booking);
        setPendingOrder(null);
      }
    } catch {
      setErrorMsg('Network error confirming payment webhook.');
    } finally {
      setVerifyingPayment(false);
    }
  };

  if (isAuthLoading || !isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#7D6456]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8521A]" />
          <span>Checking login session before booking...</span>
        </div>
      </main>
    );
  }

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

      <section className="flex-1 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto w-full space-y-8">
        <div>
          <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
            LIVE CLASS &amp; FREE DEMO SCHEDULER
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif-heading text-[#2D1C12] mt-3">
            Book a Live Class Slot
          </h1>
          <p className="text-xs sm:text-sm text-[#7D6456] mt-1">
            Only open, non-conflicting slots are displayed. Free Demo classes confirm immediately; paid sessions confirm after payment verification. Both student and parent receive email confirmation.
          </p>
        </div>

        {bookingResult ? (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-md max-w-2xl mx-auto space-y-5">
            {bookingResult.status === 'pending_payment' && pendingOrder ? (
              <form onSubmit={handleVerifyPaidBooking} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-serif-heading text-[#2D1C12]">
                    Complete Payment to Confirm Class
                  </h2>
                  <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-[#FCEFDF] text-[#7A3614] border border-[#F2DECD]">
                    Pending Payment
                  </span>
                </div>
                <p className="text-xs text-[#7D6456]">
                  Slot reserved for <strong>{bookingResult.courseTitle}</strong> on{' '}
                  <strong>{bookingResult.date}</strong> ({bookingResult.displayTime}) with{' '}
                  <strong>{bookingResult.teacherName}</strong>. Booking confirms immediately after payment webhook verification.
                </p>

                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#E8E0D2] flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={SITE_CONFIG.paymentQrImage}
                    alt="Kotak UPI QR"
                    className="w-28 h-28 object-contain bg-white p-1.5 rounded-xl border border-[#E4D7C4]"
                  />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-[#2D1C12]">
                      Amount: ₹{bookingResult.price}
                    </div>
                    <div className="text-[#5A3F31]">
                      UPI ID: <strong className="font-mono">{SITE_CONFIG.upiId}</strong>
                    </div>
                    <div className="text-[#7D6456]">
                      Booking Code: <strong>{bookingResult.bookingCode}</strong>
                    </div>
                  </div>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Enter UPI UTR / Transaction Reference"
                  value={utr}
                  onChange={(e) => setUtr(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-mono font-semibold text-[#2D1C12]"
                />

                {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={verifyingPayment}
                  className="w-full py-3.5 bg-[#1F6E4A] hover:bg-[#175538] text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {verifyingPayment
                      ? 'Verifying Webhook...'
                      : 'Verify Payment Webhook & Confirm Class'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <div className="text-center space-y-5">
                <div className="w-16 h-16 rounded-3xl bg-[#EAF4EE] text-[#1F6E4A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <span className="text-[11px] font-black uppercase px-3 py-1 rounded-full bg-[#EAF4EE] text-[#18573B] border border-[#C6E0D1]">
                    {bookingResult.isFreeDemo ? 'Free Demo Confirmed' : 'Paid Class Confirmed'}
                  </span>
                  <h2 className="text-2xl font-serif-heading text-[#2D1C12] mt-3">
                    Your Class Is Booked!
                  </h2>
                  <p className="text-xs text-[#7D6456] mt-1">
                    Booking Code: <strong>{bookingResult.bookingCode}</strong>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E8E0D2] text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Course:</span>
                    <span className="font-bold text-[#2D1C12]">{bookingResult.courseTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Teacher:</span>
                    <span className="font-bold text-[#2D1C12]">{bookingResult.teacherName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Date &amp; Time:</span>
                    <span className="font-bold text-[#2D1C12]">
                      {bookingResult.date} • {bookingResult.displayTime}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-[#E8E0D2]">
                    <span className="text-[#7D6456] flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-[#1F6E4A]" /> Confirmation Emails:
                    </span>
                    <span className="font-bold text-[#18573B]">
                      Sent to Student &amp; Linked Parent ✓
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <a
                    href={bookingResult.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 bg-[#FAF7F2] hover:bg-[#EFE8DC] border border-[#E4D7C4] text-[#2D1C12] font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <Video className="w-4 h-4 text-[#C8521A]" />
                    <span>Google Meet Link</span>
                  </a>
                  <a
                    href="/student-portal"
                    className="py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>Manage in Student Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleBookSlot} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Course, Date & Available Slots */}
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-sm space-y-6">
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-2">
                  1. Select Course
                </label>
                <select
                  value={selectedCourseId}
                  onChange={(e) => setSelectedCourseId(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-xs sm:text-sm font-bold text-[#2D1C12]"
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.board} • Class {c.classLevel})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-2">
                  2. Pick Available Date
                </label>
                {loadingSlots ? (
                  <p className="text-xs text-[#7D6456]">Loading available slots...</p>
                ) : uniqueDates.length === 0 ? (
                  <p className="text-xs text-[#7D6456] p-3 rounded-xl bg-[#FAF7F2]">
                    All upcoming slots for this course are currently booked. Try another course or ask Admin to publish a new slot.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {uniqueDates.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => {
                          setSelectedDate(d);
                          const firstMatch = slots.find((s) => s.date === d);
                          if (firstMatch) setSelectedSlotId(firstMatch.id);
                        }}
                        className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 cursor-pointer transition ${
                          selectedDate === d
                            ? 'bg-[#FCEFDF] border-[#C8521A] text-[#2D1C12]'
                            : 'bg-[#FAF7F2] border-[#E8E0D2] text-[#5A3F31]'
                        }`}
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#C8521A]" />
                        <span>{d}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-2">
                  3. Pick Available Time Slot
                </label>
                <div className="space-y-2.5">
                  {slotsForDate.map((slot) => {
                    const isSelected = activeSlot?.id === slot.id;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#FCEFDF] border-[#C8521A] shadow-xs'
                            : 'bg-[#FAF7F2] border-[#E8E0D2] hover:border-[#CBB8A9]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#C8521A]" />
                            <span className="font-bold text-sm text-[#2D1C12]">
                              {slot.displayTime}
                            </span>
                            {slot.isFreeDemo ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#EAF4EE] text-[#18573B] text-[10px] font-black uppercase">
                                <Sparkles className="w-3 h-3" /> Free Demo
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-full bg-white text-[#C8521A] border border-[#F2DECD] text-[10px] font-black">
                                ₹{slot.price} Session
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-[#7D6456] flex items-center gap-3">
                            <span>Mentor: <strong>{slot.teacherName}</strong></span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3 h-3" /> {slot.remainingSeats} seat(s) left
                            </span>
                          </div>
                        </div>
                        <span className="text-xs font-black text-[#C8521A]">
                          {isSelected ? 'Selected ✓' : 'Select'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Student & Parent Confirmation Info */}
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-md space-y-4">
              <h3 className="text-lg font-serif-heading text-[#2D1C12]">
                4. Student &amp; Parent Confirmation Details
              </h3>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Student Name *
                </label>
                <input
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Student Phone *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Parent Phone *
                </label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={parentPhone}
                  onChange={(e) => setParentPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Parent Email (Optional for Email Copy)
                </label>
                <input
                  type="email"
                  value={parentEmail}
                  onChange={(e) => setParentEmail(e.target.value)}
                  placeholder="parent@gmail.com"
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                />
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !activeSlot}
                className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {submitting
                    ? 'Booking Slot...'
                    : activeSlot?.isFreeDemo
                    ? 'Confirm Free Demo Class Instantly'
                    : `Reserve Slot & Pay ₹${activeSlot?.price || 0}`}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </section>

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}

export default function BookClassPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center">
          <div className="text-sm font-semibold text-[#7D6456]">Loading class scheduler...</div>
        </main>
      }
    >
      <BookClassContent />
    </Suspense>
  );
}
