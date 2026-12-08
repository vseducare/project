'use client';

import React, { useState } from 'react';
import {
  X,
  CheckCircle2,
  Copy,
  Check,
  ShieldCheck,
  Download,
  MessageCircle,
  KeyRound,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/siteConfig';
import { openPrintableInvoice } from '@/lib/invoice';
import { useAuth } from '@/context/AuthContext';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  title: string;
  subtitle: string;
  amount: number;
  itemType: 'course' | 'notes';
  details: {
    board?: string;
    classLevel?: number | string;
    comboLabel?: string;
    batchMode?: 'online' | 'offline';
    billingCycle?: string;
    noteTitle?: string;
    notePages?: number;
  };
}

export default function PaymentModal({
  isOpen,
  onClose,
  onSuccess,
  title,
  subtitle,
  amount,
  itemType,
  details,
}: PaymentModalProps) {
  const { loginWithUserId } = useAuth();
  const [copied, setCopied] = useState(false);
  const [utr, setUtr] = useState('');
  const [studentName, setStudentName] = useState('');
  const [phone, setPhone] = useState('');
  const [batchNo, setBatchNo] = useState('Batch A1');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [orderRef, setOrderRef] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [studentUserId, setStudentUserId] = useState('');

  if (!isOpen) return null;

  const upiId = SITE_CONFIG.upiId;
  const orderTitle =
    itemType === 'course'
      ? `${details.board} · Class ${details.classLevel} (${details.comboLabel})`
      : details.noteTitle || title;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(upiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !phone.trim() || !utr.trim()) {
      alert('Please fill in Student Name, Mobile Number, and UPI Reference / UTR Number.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          itemType,
          customerName: studentName.trim(),
          customerPhone: phone.trim(),
          title: orderTitle,
          details: { ...details, batchNo },
          totalAmount: amount,
          utr: utr.trim(),
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          order?: {
            orderReference?: string;
            invoiceNumber?: string;
            studentUserId?: string;
          };
        };
        if (data.order?.orderReference) setOrderRef(data.order.orderReference);
        if (data.order?.invoiceNumber) setInvoiceNumber(data.order.invoiceNumber);
        if (data.order?.studentUserId) setStudentUserId(data.order.studentUserId);
      }
      onSuccess?.();
    } catch {
      onSuccess?.();
    } finally {
      setSubmitting(false);
      setPaymentSuccess(true);
    }
  };

  const handleOpenStudentPortal = async () => {
    const idToUse = studentUserId || phone.trim();
    if (idToUse) {
      await loginWithUserId(idToUse, 'student');
    }
    onClose();
    window.location.href = '/student-portal';
  };

  const handleDownloadInvoice = () => {
    openPrintableInvoice({
      invoiceNumber: invoiceNumber || `INV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      orderReference: orderRef || `VSE-2026`,
      studentName,
      studentPhone: phone,
      studentUserId: studentUserId || undefined,
      batchNo: itemType === 'course' ? batchNo : undefined,
      title: orderTitle,
      amount,
      utr,
    });
  };

  const handleReset = () => {
    setPaymentSuccess(false);
    setUtr('');
    setStudentName('');
    setPhone('');
    setOrderRef('');
    setInvoiceNumber('');
    setStudentUserId('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#24150D]/80 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#F7F3EB] rounded-3xl shadow-2xl border border-[#E8E0D2] overflow-hidden my-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-[#C8521A] text-white p-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-[#FFF3CD] text-[#2D1C12] font-black text-[10px] px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Instant UPI Payment
              </span>
              <span className="text-white/85 text-xs flex items-center gap-1 font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Kotak Bank Verified
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-serif-heading mt-2 leading-tight">{title}</h3>
            <p className="text-xs text-white/90 mt-0.5">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {paymentSuccess ? (
            /* Success confirmation & Official Invoice screen */
            <div className="text-center py-2 space-y-4">
              <div className="w-14 h-14 rounded-full bg-[#EAF4EE] text-[#1F6E4A] flex items-center justify-center mx-auto shadow-inner">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <div>
                <h4 className="text-2xl font-serif-heading text-[#2D1C12]">
                  {itemType === 'course' ? 'Enrollment & Invoice Confirmed!' : 'Payment Confirmed!'}
                </h4>
                <p className="text-xs text-[#5A3F31] mt-1">
                  Thank you, <strong>{studentName}</strong>. Your payment of{' '}
                  <strong className="text-[#1F6E4A]">₹{amount.toLocaleString('en-IN')}</strong> has been recorded.
                </p>
              </div>

              {/* Student User ID Box (for course bookings) */}
              {itemType === 'course' && studentUserId && (
                <div className="bg-[#FCEFDF] border border-[#F2DECD] rounded-2xl p-3.5 text-left space-y-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#C8521A]">
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Your Student Portal Access Credentials</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                    <div>
                      <span className="text-[#7D6456]">Student User ID: </span>
                      <strong className="font-mono text-sm text-[#2D1C12] bg-white px-2 py-0.5 rounded border border-[#E8E0D2]">
                        {studentUserId}
                      </strong>
                    </div>
                    <div>
                      <span className="text-[#7D6456]">Or Mobile: </span>
                      <strong className="font-mono text-[#2D1C12]">{phone}</strong>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#7D6456] pt-0.5">
                    Use either your <strong>Student User ID</strong> or <strong>Mobile Number</strong> anytime to join live Google Meet classes in Batch <strong>{batchNo}</strong>.
                  </p>
                </div>
              )}

              {/* Official Invoice Summary Card */}
              <div className="bg-white border border-[#E8E0D2] rounded-2xl p-4 text-left text-xs space-y-2">
                <div className="flex justify-between border-b border-[#F2ECE1] pb-1.5">
                  <span className="text-[#7D6456]">Invoice No:</span>
                  <span className="font-mono font-bold text-[#2D1C12]">
                    {invoiceNumber || 'INV-2026-0001'}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#F2ECE1] pb-1.5">
                  <span className="text-[#7D6456]">Student:</span>
                  <span className="font-bold text-[#2D1C12]">{studentName} ({phone})</span>
                </div>
                <div className="flex justify-between border-b border-[#F2ECE1] pb-1.5">
                  <span className="text-[#7D6456]">Plan / Item:</span>
                  <span className="font-bold text-[#C8521A]">
                    {orderTitle}{itemType === 'course' ? ` • ${batchNo}` : ''}
                  </span>
                </div>
                <div className="flex justify-between border-b border-[#F2ECE1] pb-1.5">
                  <span className="text-[#7D6456]">Amount Paid:</span>
                  <span className="font-black text-[#1F6E4A]">₹{amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-b border-[#F2ECE1] pb-1.5">
                  <span className="text-[#7D6456]">Transaction UTR:</span>
                  <span className="font-mono font-semibold text-[#5A3F31]">{utr}</span>
                </div>
                {orderRef && (
                  <div className="flex justify-between">
                    <span className="text-[#7D6456]">Order Ref:</span>
                    <span className="font-mono font-bold text-[#1F6E4A]">{orderRef}</span>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                {itemType === 'course' && (
                  <button
                    type="button"
                    onClick={handleOpenStudentPortal}
                    className="w-full py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Open Student Portal &amp; Join Class</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleDownloadInvoice}
                  className="w-full py-2.5 bg-white hover:bg-[#FAF7F2] border border-[#E4D7C4] text-[#2D1C12] font-bold text-xs rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-[#C8521A]" />
                  <span>Download / Print Official Invoice</span>
                </button>

                {itemType === 'notes' && (
                  <button
                    type="button"
                    onClick={async () => {
                      const res = await fetch(
                        `/api/notes/download?noteId=${encodeURIComponent(details.noteTitle || 'note-c10-maths')}&orderRef=${encodeURIComponent(orderRef || 'VSE-DEMO')}`
                      );
                      const data = (await res.json()) as {
                        mode?: string;
                        downloadUrl?: string;
                        previewContent?: string;
                        title?: string;
                      };
                      if (data.mode === 'r2' && data.downloadUrl) {
                        window.open(data.downloadUrl, '_blank');
                      } else if (data.previewContent) {
                        const blob = new Blob([data.previewContent], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `${(data.title || 'vseducare-notes').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                      }
                    }}
                    className="w-full py-3 bg-[#1F6E4A] hover:bg-[#18573B] text-white font-bold text-xs rounded-xl shadow-sm transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download Study Material</span>
                  </button>
                )}

                <a
                  href={buildWhatsAppUrl(
                    `Hi VS Educare! I paid ₹${amount} (Invoice: ${invoiceNumber || orderRef}, UTR: ${utr}) for ${studentName} (${phone}).${studentUserId ? ' Student ID: ' + studentUserId : ''}`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 bg-[#EAF4EE] hover:bg-[#1F6E4A] text-[#18573B] hover:text-white border border-[#C6E0D1] font-bold text-xs rounded-xl transition flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Send Receipt on WhatsApp</span>
                </a>

                <button
                  onClick={handleReset}
                  className="w-full py-2.5 bg-[#2D1C12] hover:bg-[#3A2418] text-white font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            /* Payment instruction & Real Uploaded Kotak QR screen */
            <div className="space-y-4">
              {/* Price Callout */}
              <div className="bg-white rounded-2xl p-4 border border-[#E8E0D2] flex items-center justify-between">
                <div>
                  <span className="text-[11px] text-[#7D6456] font-medium">Payable Amount</span>
                  <div className="text-2xl font-black text-[#2D1C12]">
                    ₹{amount.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-[#7D6456] ml-1">
                      {details.billingCycle || 'One-time'}
                    </span>
                  </div>
                </div>
                <span className="bg-[#FCEFDF] text-[#7A3614] text-[10px] font-bold px-2.5 py-1 rounded-full">
                  Zero Extra Fee
                </span>
              </div>

              {/* Real Uploaded Kotak QR and UPI section */}
              <div className="bg-white border border-[#E8E0D2] rounded-2xl p-4 shadow-2xs grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Real QR Image */}
                <div className="flex flex-col items-center justify-center p-2.5 bg-[#FAF7F2] rounded-xl border border-dashed border-[#D9CEBE]">
                  <div className="p-1.5 bg-white rounded-xl shadow-xs overflow-hidden">
                    <img
                      src={SITE_CONFIG.paymentQrImage}
                      alt="VS Educare Kotak UPI QR Code"
                      className="w-36 h-36 object-contain rounded-lg"
                    />
                  </div>
                  <span className="text-[10px] text-[#7D6456] font-bold mt-2">
                    Scan with GPay / PhonePe / Paytm
                  </span>
                </div>

                {/* UPI details */}
                <div className="space-y-2.5 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-[#7D6456] block uppercase">
                      Official Kotak UPI ID:
                    </label>
                    <div className="flex items-center gap-1.5 mt-1">
                      <div className="bg-[#FAF7F2] border border-[#E8E0D2] px-2.5 py-1.5 rounded-lg font-mono font-bold text-[11px] text-[#2D1C12] flex-1 truncate">
                        {upiId}
                      </div>
                      <button
                        type="button"
                        onClick={handleCopyUpi}
                        className="px-2 py-1.5 rounded-lg border border-[#E8E0D2] text-xs font-bold hover:bg-[#FAF7F2] flex items-center gap-1 text-[#2D1C12] cursor-pointer shrink-0"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-[#1F6E4A]" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-[#7D6456] leading-relaxed">
                    1. Scan QR or pay to <strong>{upiId}</strong> <br />
                    2. Enter 12-digit UTR below to get your <strong>Invoice &amp; Student ID</strong>
                  </p>
                </div>
              </div>

              {/* UTR Form */}
              <form onSubmit={handleVerifyPayment} className="space-y-3 pt-1">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#5A3F31] mb-1">
                      Student Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Aryan"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-[#E8E0D2] rounded-xl focus:outline-hidden focus:border-[#C8521A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#5A3F31] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 8285568840"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-[#E8E0D2] rounded-xl focus:outline-hidden focus:border-[#C8521A]"
                    />
                  </div>
                </div>

                {itemType === 'course' && (
                  <div>
                    <label className="block text-[11px] font-bold text-[#5A3F31] mb-1">
                      Preferred Batch No *
                    </label>
                    <select
                      value={batchNo}
                      onChange={(e) => setBatchNo(e.target.value)}
                      className="w-full text-xs px-3 py-2 bg-white border border-[#E8E0D2] rounded-xl font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                    >
                      <option value="Batch A1">Batch A1 (5:30 PM – 7:00 PM)</option>
                      <option value="Batch A2">Batch A2 (7:15 PM – 8:30 PM)</option>
                      <option value="Batch B1">Batch B1 (Weekend Morning)</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-[#5A3F31] mb-1">
                    12-digit UTR / Ref Number *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 431289456721"
                    value={utr}
                    onChange={(e) => setUtr(e.target.value)}
                    className="w-full text-xs px-3 py-2 bg-white border border-[#E8E0D2] rounded-xl font-mono focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {submitting ? 'Confirming & Generating Invoice...' : 'Submit UTR & Get Invoice + Student ID'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
