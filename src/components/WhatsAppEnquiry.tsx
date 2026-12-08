'use client';

import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/siteConfig';
import { useAuth } from '@/context/AuthContext';

interface WhatsAppEnquiryProps {
  phoneNumber?: string;
  defaultMessage?: string;
}

export default function WhatsAppEnquiry({
  phoneNumber = SITE_CONFIG.whatsappPhone,
  defaultMessage = 'Admission & Batch Enquiry',
}: WhatsAppEnquiryProps) {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentClass, setStudentClass] = useState('10');
  const [preferredBoard, setPreferredBoard] = useState('CBSE');
  const [topicNote, setTopicNote] = useState(defaultMessage);

  useEffect(() => {
    if (user) {
      setStudentName((prev) => prev || user.studentName || user.name || '');
      setStudentPhone((prev) => prev || user.phone || '');
      if (user.studentClass) setStudentClass(String(user.studentClass));
      if (user.studentBoard) setPreferredBoard(user.studentBoard);
    }
  }, [user]);

  const buildStructuredMessage = (topic: string) => {
    return [
      'Hi VS Educare! New Enquiry:',
      `Name: ${studentName.trim() || 'Student'}`,
      `Class: Class ${studentClass}`,
      `Board: ${preferredBoard}`,
      `Phone No: ${studentPhone.trim() || 'Will share on chat'}`,
      topic ? `Topic: ${topic}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  };

  const getWhatsAppUrl = (msg: string) => {
    return `https://wa.me/${phoneNumber}?text=${encodeURIComponent(msg)}`;
  };

  const logEnquiry = (message: string, source: string) => {
    fetch('/api/enquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentName: studentName.trim() || 'WhatsApp Visitor',
        phone: studentPhone.trim() || 'WhatsApp Chat',
        board: preferredBoard,
        classLevel: Number(studentClass),
        message,
        source,
      }),
      keepalive: true,
    }).catch(() => {});
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Quick Popover Card */}
      {isOpen && (
        <div className="mb-3 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-[#E8E0D2] overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="bg-[#1F6E4A] text-white p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center font-bold text-sm">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight">VS Educare WhatsApp</h4>
                <p className="text-[11px] text-[#D7EDE2]">Send Name, Class, Board &amp; Phone directly</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition cursor-pointer"
              aria-label="Close WhatsApp popup"
            >
              <X className="w-4 h-4 text-white" />
            </button>
          </div>

          {/* Content Body */}
          <div className="p-4 space-y-3 bg-[#FAF7F2]">
            <p className="text-[11px] text-[#5A3F31] leading-relaxed">
              Fill your details below to open WhatsApp with your formatted enquiry pre-filled to V.S. Sir ({SITE_CONFIG.whatsappDisplay}).
            </p>

            {/* Student Name & Phone */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold text-[#7D6456] block mb-1">Name</label>
                <input
                  type="text"
                  placeholder="Student Name"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full bg-white border border-[#E4D7C4] rounded-lg p-1.5 text-xs font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#1F6E4A]"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#7D6456] block mb-1">Phone No</label>
                <input
                  type="tel"
                  maxLength={10}
                  placeholder="10-digit mobile"
                  value={studentPhone}
                  onChange={(e) => setStudentPhone(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-white border border-[#E4D7C4] rounded-lg p-1.5 text-xs font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#1F6E4A]"
                />
              </div>
            </div>

            {/* Class & Board Selectors */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold text-[#7D6456] block mb-1">Class</label>
                <select
                  value={studentClass}
                  onChange={(e) => setStudentClass(e.target.value)}
                  className="w-full bg-white border border-[#E4D7C4] rounded-lg p-1.5 text-xs font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#1F6E4A]"
                >
                  {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-[#7D6456] block mb-1">Board</label>
                <select
                  value={preferredBoard}
                  onChange={(e) => setPreferredBoard(e.target.value)}
                  className="w-full bg-white border border-[#E4D7C4] rounded-lg p-1.5 text-xs font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#1F6E4A]"
                >
                  <option value="CBSE">CBSE</option>
                  <option value="ICSE">ICSE</option>
                  <option value="International">International</option>
                </select>
              </div>
            </div>

            {/* Quick Prompt Links */}
            <div className="space-y-1.5 pt-0.5">
              <a
                href={getWhatsAppUrl(buildStructuredMessage('Admissions & Fees'))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  logEnquiry(buildStructuredMessage('Admissions & Fees'), 'whatsapp-quick-prompt')
                }
                className="w-full text-left p-2 rounded-xl bg-white hover:bg-[#EAF4EE] border border-[#E8E0D2] hover:border-[#1F6E4A]/40 text-[11px] font-medium text-[#2D1C12] transition flex items-center justify-between cursor-pointer"
              >
                <span>Course Admissions &amp; Fees</span>
                <span className="text-[#1F6E4A] font-bold text-xs">→</span>
              </a>

              <a
                href={getWhatsAppUrl(buildStructuredMessage('Free 1-on-1 Demo Class'))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  logEnquiry(
                    buildStructuredMessage('Free 1-on-1 Demo Class'),
                    'whatsapp-quick-prompt'
                  )
                }
                className="w-full text-left p-2 rounded-xl bg-white hover:bg-[#EAF4EE] border border-[#E8E0D2] hover:border-[#1F6E4A]/40 text-[11px] font-medium text-[#2D1C12] transition flex items-center justify-between cursor-pointer"
              >
                <span>Book a Free 1-on-1 Demo Session</span>
                <span className="text-[#1F6E4A] font-bold text-xs">→</span>
              </a>
            </div>

            {/* Topic + Direct WhatsApp Open */}
            <div className="pt-1">
              <input
                type="text"
                value={topicNote}
                onChange={(e) => setTopicNote(e.target.value)}
                className="w-full bg-white border border-[#E4D7C4] rounded-xl px-2.5 py-2 text-xs text-[#2D1C12] focus:outline-hidden focus:border-[#1F6E4A]"
                placeholder="Your message / question..."
              />
              <a
                href={getWhatsAppUrl(buildStructuredMessage(topicNote))}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => logEnquiry(buildStructuredMessage(topicNote), 'whatsapp-custom-chat')}
                className="mt-2 w-full py-2.5 bg-[#1F6E4A] hover:bg-[#18573B] text-white rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Details on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Main Floating Trigger Button (Refined Forest Sage Pill) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Direct WhatsApp Enquiry"
        className="group flex items-center gap-2 bg-[#1F6E4A] hover:bg-[#18573B] text-white px-4 py-2.5 rounded-full shadow-lg hover:shadow-xl border border-white/25 transition-all duration-200 hover:scale-[1.03] cursor-pointer"
      >
        <div className="relative flex items-center justify-center">
          <MessageCircle className="w-5 h-5" />
          <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F4C983] opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F4C983]"></span>
          </span>
        </div>
        <span className="font-bold text-xs tracking-wide hidden sm:inline">
          WhatsApp Enquiry
        </span>
      </button>
    </div>
  );
}
