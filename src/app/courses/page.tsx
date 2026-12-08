'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import CourseConfigurator from '@/components/CourseConfigurator';
import Footer from '@/components/Footer';
import { COURSE_CATALOG } from '@/data/mockData';
import { useAuth } from '@/context/AuthContext';
import { BoardType, ClassLevel, SubjectName } from '@/types';
import { Clock, Users, Award, ArrowRight, Calendar, Sparkles } from 'lucide-react';

function CoursesContent() {
  const searchParams = useSearchParams();
  const boardParam = searchParams.get('board') as BoardType | null;
  const classParam = Number(searchParams.get('class'));
  const subjectsParam = searchParams.get('subjects');

  const initialBoard: BoardType =
    boardParam === 'CBSE' || boardParam === 'ICSE' || boardParam === 'International'
      ? boardParam
      : 'CBSE';

  const initialClass: ClassLevel =
    classParam >= 6 && classParam <= 12 ? (classParam as ClassLevel) : 6;

  const parsedSubjects = subjectsParam
    ? (subjectsParam
        .split(',')
        .filter((s) => s === 'Maths' || s === 'Science') as SubjectName[])
    : [];

  const initialSubjects: SubjectName[] =
    initialClass >= 11
      ? ['Maths']
      : parsedSubjects.length > 0
      ? parsedSubjects
      : ['Maths', 'Science'];

  return (
    <CourseConfigurator
      initialBoard={initialBoard}
      initialClass={initialClass}
      initialSubjects={initialSubjects}
    />
  );
}

function CourseCatalogCards() {
  const { isAuthenticated } = useAuth();

  const navigateWithAuthGate = (targetUrl: string) => {
    if (!isAuthenticated) {
      window.location.href = `/login?next=${encodeURIComponent(targetUrl)}`;
      return;
    }
    window.location.href = targetUrl;
  };

  return (
    <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
      <div className="mb-6">
        <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A]">
          PUBLIC COURSE CATALOG &amp; DEMO PREVIEWS
        </span>
        <h2 className="text-2xl sm:text-3xl font-serif-heading text-[#2D1C12] mt-1">
          Popular Board Courses (Browse Prices &amp; Syllabus Free)
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {COURSE_CATALOG.map((course) => (
          <div
            key={course.id}
            className="bg-white rounded-3xl p-6 border border-[#E8E0D2] shadow-sm flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#FCEFDF] text-[#C8521A] border border-[#F2DECD]">
                  {course.board} • Class {course.classLevel} • ID #{course.id}
                </span>
                <span className="text-xs font-bold text-[#18573B] bg-[#EAF4EE] px-2.5 py-1 rounded-full">
                  {course.seatsLeft} seats left
                </span>
              </div>

              <h3 className="text-xl font-serif-heading text-[#2D1C12]">{course.title}</h3>
              <p className="text-xs text-[#7D6456]">{course.batchTiming}</p>

              <div className="p-3 rounded-2xl bg-[#FAF7F2] border border-[#EFE8DC] text-xs text-[#5A3F31] flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#C8521A] shrink-0 mt-0.5" />
                <span>{course.demoPreview}</span>
              </div>

              <ul className="space-y-1 text-xs text-[#5A3F31]">
                {course.highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#F2ECE1] space-y-3">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-2xl font-black text-[#2D1C12]">
                    ₹{course.monthlyPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs text-[#7D6456]"> / month</span>
                </div>
                <span className="text-[11px] text-[#7D6456] font-semibold">
                  1-on-1 Trial: Free Demo / ₹{course.sessionPrice}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    navigateWithAuthGate(
                      `/checkout?courseId=${course.id}&board=${encodeURIComponent(
                        course.board
                      )}&class=${course.classLevel}&subjects=${encodeURIComponent(
                        course.subjects.join(',')
                      )}&mode=${course.mode}&price=${course.monthlyPrice}`
                    )
                  }
                  className="py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Buy Course</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateWithAuthGate(`/book-class?courseId=${course.id}`)}
                  className="py-3 bg-[#2D1C12] hover:bg-[#432B1D] text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Book a Class</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function CoursesPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          if (id === 'courses') return;
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
        onSelectBatchQuick={(batchInfo) => {
          const params = new URLSearchParams({
            board: batchInfo.board,
            class: String(batchInfo.classLevel),
            subjects: batchInfo.subjects.join(','),
          });
          window.location.href = `/courses?${params.toString()}`;
        }}
      />

      {/* Page Header */}
      <section className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="max-w-3xl mb-10">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
            COURSE CURRICULUM &amp; ADMISSIONS
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif-heading text-[#2D1C12] mt-3 leading-tight">
            Academic Courses for Classes 6 to 12
          </h1>
          <p className="text-sm sm:text-base text-[#7D6456] mt-2">
            Structured batches designed strictly according to school board exam guidelines. Transparent monthly pricing with zero long-term lock-ins.
          </p>
        </div>

        {/* Feature Highlights Banner */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D2] shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2D1C12] block">Small Batches, Big Attention</span>
              <span className="text-[11px] text-[#7D6456]">Individual teacher attention</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D2] shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2D1C12]">Flexible Batches</span>
              <span className="text-[11px] text-[#7D6456] block">Evening &amp; weekend timings</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-[#E8E0D2] shadow-2xs flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2D1C12]">Weekly Assessments</span>
              <span className="text-[11px] text-[#7D6456] block">Detailed score reports for parents</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Course Configurator */}
      <Suspense fallback={<div className="py-16 text-center text-xs text-[#7D6456]">Loading course configurator...</div>}>
        <CoursesContent />
      </Suspense>

      <CourseCatalogCards />

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}
