'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
      />
      <section className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
          BILLING &amp; REFUNDS
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif-heading text-[#2D1C12]">
          Refund Policy
        </h1>
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] space-y-4 text-xs sm:text-sm text-[#5A3F31] leading-relaxed">
          <p>
            <strong>Course Batches (Monthly Plan):</strong> We offer a free demo class before enrollment with zero long-term lock-ins. If you decide not to continue within the first 7 days of your initial monthly cycle, reach out to support for a full refund or batch transfer.
          </p>
          <p>
            <strong>Digital Study Notes (PDFs):</strong> Due to the instant digital delivery nature of downloadable PDF study materials, completed notes orders are non-refundable once accessed or downloaded. If you face any duplicate payment or technical file issue, contact us via WhatsApp or email within 48 hours for immediate resolution.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
