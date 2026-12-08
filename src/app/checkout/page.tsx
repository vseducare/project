'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import { findCatalogCourse, calculateSubjectPricing } from '@/data/mockData';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/siteConfig';
import { openPrintableInvoice } from '@/lib/invoice';
import { BoardType, ClassLevel, BatchMode, SubjectName } from '@/types';
import {
  ShieldCheck,
  Lock,
  Unlock,
  ArrowRight,
  CheckCircle2,
  Receipt,
  MessageCircle,
  Loader2,
  AlertCircle,
} from 'lucide-react';

interface OrderRecord {
  id: string;
  orderReference: string;
  invoiceNumber?: string;
  studentUserId?: string;
  batchNo?: string;
  title: string;
  totalAmount: number;
  utr: string;
  paymentStatus: 'pending_payment' | 'awaiting_verification' | 'completed' | 'failed';
  courseUnlocked: boolean;
  webhookVerified: boolean;
  webhookEventId?: string;
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { user, isAuthenticated, isAuthLoading, completeProfile } = useAuth();

  const courseIdParam = searchParams.get('courseId') || '12';
  const catalogCourse = findCatalogCourse(courseIdParam);

  const boardParam = (searchParams.get('board') as BoardType) || catalogCourse.board;
  const classParam = Number(searchParams.get('class')) || catalogCourse.classLevel;
  const subjectsParam = searchParams.get('subjects');
  const modeParam = (searchParams.get('mode') as BatchMode) || catalogCourse.mode;
  const batchParam = searchParams.get('batch') || 'Batch A1';

  const parsedSubjects: SubjectName[] = subjectsParam
    ? (subjectsParam
        .split(',')
        .filter((s) => s === 'Maths' || s === 'Science' || s === 'Social Science') as SubjectName[])
    : catalogCourse.subjects;
  const subjects = parsedSubjects.length > 0 ? parsedSubjects : catalogCourse.subjects;
  const pricing = calculateSubjectPricing(
    classParam >= 11 ? ['Maths'] : subjects,
    classParam as ClassLevel,
    boardParam,
    modeParam
  );
  const amount = Number(searchParams.get('price')) || pricing.monthly || catalogCourse.monthlyPrice;
  const courseTitle =
    searchParams.get('title') ||
    `${boardParam} • Class ${classParam} (${classParam >= 11 ? 'Maths' : subjects.join(' + ')})`;

  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [batchNo, setBatchNo] = useState(batchParam);
  const [utr, setUtr] = useState('');

  const [createdOrder, setCreatedOrder] = useState<OrderRecord | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [isVerifyingWebhook, setIsVerifyingWebhook] = useState(false);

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

  const handleCreatePendingOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanStudentPhone = studentPhone.replace(/\D/g, '').slice(-10);
    const cleanParentPhone = parentPhone.replace(/\D/g, '').slice(-10);

    if (studentName.trim().length < 2) {
      setErrorMsg('Please enter student full name.');
      return;
    }
    if (cleanStudentPhone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit student phone number.');
      return;
    }
    if (cleanParentPhone.length < 10) {
      setErrorMsg('Parent phone number (10 digits) is required before checkout.');
      return;
    }

    setIsCreatingOrder(true);
    try {
      // Save profile details first if missing on user session
      if (!user?.profileCompleted || !user?.parentPhone) {
        await completeProfile({
          name: studentName.trim(),
          studentPhone: cleanStudentPhone,
          parentPhone: cleanParentPhone,
          parentEmail: parentEmail.trim() || undefined,
          studentClass: classParam,
          studentBoard: boardParam,
        });
      }

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType: 'course',
          courseId: courseIdParam,
          customerName: studentName.trim(),
          customerPhone: cleanStudentPhone,
          parentPhone: cleanParentPhone,
          customerEmail: user?.email || user?.identifier,
          title: courseTitle,
          details: {
            board: boardParam,
            classLevel: classParam,
            comboLabel: classParam >= 11 ? 'Maths' : subjects.join(' + '),
            batchMode: modeParam,
            batchNo,
            courseId: courseIdParam,
          },
          totalAmount: amount,
        }),
      });

      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Could not initialize order.');
      } else {
        setCreatedOrder(data.order);
      }
    } catch {
      setErrorMsg('Network error creating pre-payment order.');
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const handleConfirmWebhookPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdOrder) return;
    setErrorMsg('');

    const cleanUtr = utr.trim();
    if (cleanUtr.length < 4) {
      setErrorMsg('Enter your UPI UTR / Transaction Ref (at least 4 chars) to verify.');
      return;
    }

    setIsVerifyingWebhook(true);
    try {
      const res = await fetch('/api/payments/confirm-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: createdOrder.id,
          utr: cleanUtr,
        }),
      });
      const data = (await res.json()) as {
        verified?: boolean;
        order?: OrderRecord;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || 'Payment webhook verification failed.');
      } else {
        setCreatedOrder(data.order);
      }
    } catch {
      setErrorMsg('Network error verifying payment webhook.');
    } finally {
      setIsVerifyingWebhook(false);
    }
  };

  if (isAuthLoading || !isAuthenticated) {
    return (
      <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#7D6456]">
          <Loader2 className="w-4 h-4 animate-spin text-[#C8521A]" />
          <span>Verifying session before checkout...</span>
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

      <section className="flex-1 py-10 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
        <div className="mb-8">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
            AUTHENTICATED COURSE CHECKOUT
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif-heading text-[#2D1C12] mt-3">
            Complete Your Enrollment
          </h1>
          <p className="text-xs sm:text-sm text-[#7D6456] mt-1">
            Signed in as <strong>{user?.email || user?.identifier}</strong>. Your order is recorded before payment and unlocked only once our payment webhook confirms receipt.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Order Summary */}
          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E8E0D2] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-[#7D6456]">
                Selected Course (#{courseIdParam})
              </span>
              {createdOrder?.courseUnlocked ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#EAF4EE] text-[#18573B] border border-[#C6E0D1]">
                  <Unlock className="w-3 h-3" /> Unlocked
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-[#FCEFDF] text-[#7A3614] border border-[#F2DECD]">
                  <Lock className="w-3 h-3" /> Locked Until Paid
                </span>
              )}
            </div>

            <h2 className="text-xl font-serif-heading text-[#2D1C12]">{courseTitle}</h2>

            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#EFE8DC] space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#7D6456]">Board &amp; Class</span>
                <span className="font-bold text-[#2D1C12]">{boardParam} • Class {classParam}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7D6456]">Batch Timing</span>
                <span className="font-bold text-[#2D1C12]">{batchNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#7D6456]">Mode</span>
                <span className="font-bold text-[#2D1C12] capitalize">{modeParam}</span>
              </div>
              <div className="border-t border-[#E8E0D2] pt-2 mt-2 flex justify-between items-baseline">
                <span className="font-bold text-[#2D1C12]">Monthly Fee</span>
                <span className="text-2xl font-black text-[#C8521A]">
                  ₹{amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {createdOrder && (
              <div className="p-3.5 rounded-2xl bg-[#FAF7F2] border border-[#E4D7C4] text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#7D6456]">Order Ref:</span>
                  <span className="font-mono font-bold text-[#2D1C12]">
                    {createdOrder.orderReference}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7D6456]">Payment Status:</span>
                  <span className="font-bold text-[#C8521A]">{createdOrder.paymentStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7D6456]">Webhook Verified:</span>
                  <span className="font-bold text-[#2D1C12]">
                    {createdOrder.webhookVerified ? 'Yes ✓' : 'No (Pending)'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Right: 3-Stage Checkout */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-md">
            {createdOrder?.webhookVerified && createdOrder.courseUnlocked ? (
              <div className="text-center space-y-5 py-2">
                <div className="w-16 h-16 rounded-3xl bg-[#EAF4EE] text-[#1F6E4A] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-9 h-9" />
                </div>

                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#18573B] bg-[#EAF4EE] border border-[#C6E0D1] px-3 py-1 rounded-full">
                    Webhook Verified • Course Unlocked
                  </span>
                  <h2 className="text-2xl font-serif-heading text-[#2D1C12] mt-3">
                    Welcome to VS Educare!
                  </h2>
                  <p className="text-xs text-[#7D6456] mt-1">
                    Student User ID <strong>{createdOrder.studentUserId}</strong> and parent phone{' '}
                    <strong>{parentPhone}</strong> are active on both Student &amp; Parent portals.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#E4D7C4] text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Official Invoice No:</span>
                    <span className="font-mono font-bold text-[#2D1C12]">
                      {createdOrder.invoiceNumber}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Student User ID:</span>
                    <span className="font-mono font-black text-[#C8521A]">
                      {createdOrder.studentUserId}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Webhook Event:</span>
                    <span className="font-mono text-[#2D1C12]">{createdOrder.webhookEventId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Amount Paid:</span>
                    <span className="font-bold text-[#1F6E4A]">
                      ₹{createdOrder.totalAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      openPrintableInvoice({
                        invoiceNumber: createdOrder.invoiceNumber || createdOrder.orderReference,
                        orderReference: createdOrder.orderReference,
                        studentUserId: createdOrder.studentUserId || 'VSE-NEW',
                        studentName,
                        studentPhone,
                        title: createdOrder.title,
                        batchNo,
                        amount: createdOrder.totalAmount,
                        utr: createdOrder.utr,
                        dateStr: new Date().toLocaleDateString('en-IN'),
                      })
                    }
                    className="py-3 bg-[#FAF7F2] hover:bg-[#EFE8DC] border border-[#E4D7C4] text-[#2D1C12] font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Receipt className="w-4 h-4 text-[#C8521A]" />
                    <span>Print / Download Invoice</span>
                  </button>

                  <a
                    href="/student-portal"
                    className="py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
                  >
                    <span>Open Student Portal</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ) : !createdOrder ? (
              <form onSubmit={handleCreatePendingOrder} className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#F2ECE1]">
                  <ShieldCheck className="w-5 h-5 text-[#C8521A]" />
                  <h3 className="text-lg font-serif-heading text-[#2D1C12]">
                    Step 1: Student &amp; Parent Details
                  </h3>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="e.g. Riya Verma"
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                      placeholder="10-digit student mobile"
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
                      placeholder="10-digit parent mobile"
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                      Preferred Batch
                    </label>
                    <select
                      value={batchNo}
                      onChange={(e) => setBatchNo(e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold text-[#2D1C12]"
                    >
                      <option value="Batch A1">Batch A1 (5:30 PM – 7:00 PM)</option>
                      <option value="Batch A2">Batch A2 (7:15 PM – 8:30 PM)</option>
                      <option value="Batch B1">Batch B1 (Weekend Morning)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                      Parent Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={parentEmail}
                      onChange={(e) => setParentEmail(e.target.value)}
                      placeholder="parent@gmail.com"
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12]"
                    />
                  </div>
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isCreatingOrder}
                  className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isCreatingOrder
                      ? 'Creating Order...'
                      : `Create Order & Proceed to Payment (₹${amount.toLocaleString('en-IN')})`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleConfirmWebhookPayment} className="space-y-4">
                <div className="flex items-center justify-between pb-2 border-b border-[#F2ECE1]">
                  <h3 className="text-lg font-serif-heading text-[#2D1C12]">
                    Step 2: Pay via Kotak UPI &amp; Verify Webhook
                  </h3>
                  <span className="text-[11px] font-bold text-[#C8521A]">
                    Order Created: {createdOrder.orderReference}
                  </span>
                </div>

                <div className="bg-[#FAF7F2] p-4 rounded-2xl border border-[#E8E0D2] flex flex-col sm:flex-row items-center gap-5">
                  <div className="w-36 h-36 bg-white p-2 rounded-xl border border-[#E4D7C4] shrink-0">
                    <img
                      src={SITE_CONFIG.paymentQrImage}
                      alt="Kotak Bank UPI QR Code"
                      className="w-full h-full object-contain rounded-lg"
                    />
                  </div>
                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-[#2D1C12]">
                      Pay ₹{amount.toLocaleString('en-IN')} using any UPI App
                    </p>
                    <p className="text-[#5A3F31]">
                      UPI ID:{' '}
                      <strong className="font-mono text-[#2D1C12]">{SITE_CONFIG.upiId}</strong>
                    </p>
                    <p className="text-[#7D6456]">
                      Course stays <strong>Locked</strong> until payment webhook verifies your transaction.
                    </p>
                    <a
                      href={buildWhatsAppUrl(
                        `Order ${createdOrder.orderReference} — ₹${amount} for ${courseTitle}`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[#1F6E4A] font-bold hover:underline pt-1"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Support: {SITE_CONFIG.whatsappDisplay}</span>
                    </a>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Enter UPI Transaction / UTR Reference *
                  </label>
                  <input
                    type="text"
                    required
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    placeholder="e.g. 431982041122 or TESTUTR101"
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-mono font-semibold text-[#2D1C12]"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isVerifyingWebhook}
                  className="w-full py-3.5 bg-[#1F6E4A] hover:bg-[#175538] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isVerifyingWebhook
                      ? 'Verifying Payment Webhook...'
                      : 'Verify Payment Webhook & Unlock Course'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center">
          <div className="text-sm font-semibold text-[#7D6456]">Loading secure checkout...</div>
        </main>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
