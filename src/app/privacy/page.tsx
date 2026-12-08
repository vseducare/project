'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function PrivacyPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
      />
      <section className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
          LEGAL &amp; PRIVACY
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif-heading text-[#2D1C12]">
          Privacy Policy
        </h1>
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] space-y-4 text-xs sm:text-sm text-[#5A3F31] leading-relaxed">
          <p>
            <strong>VS Educare</strong> respects the privacy of every student and parent. We collect only the details necessary for academic enrollment, live classes, doubt support, and parent progress updates (such as student name, class, board, contact mobile number, and email address).
          </p>
          <p>
            <strong>How We Use Information:</strong> Contact numbers and email addresses are used exclusively to verify Parent/Student Portal access, share class schedules, provide doubt answers, and deliver purchased digital study notes.
          </p>
          <p>
            <strong>Data Protection:</strong> Your data is never sold or shared with third-party advertisers. All uploaded study files and portal records are protected through secure authentication and signed access controls.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
