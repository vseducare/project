'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function TermsPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
      />
      <section className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 space-y-6">
        <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
          STUDENT &amp; PARENT TERMS
        </span>
        <h1 className="text-3xl sm:text-4xl font-serif-heading text-[#2D1C12]">
          Terms of Service
        </h1>
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] space-y-4 text-xs sm:text-sm text-[#5A3F31] leading-relaxed">
          <p>
            <strong>Batch Enrollment:</strong> Seats are reserved in small focused batches upon fee confirmation. Students are expected to attend live online or offline classes punctually and complete weekly practice sheets.
          </p>
          <p>
            <strong>Study Notes License:</strong> Digital PDF study notes and question banks purchased or unlocked via the Student Portal are licensed strictly for individual student use. Redistribution, resale, or public uploading of VS Educare material is prohibited.
          </p>
          <p>
            <strong>Portal Access:</strong> Parents and students should keep their registered login credentials confidential.
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
