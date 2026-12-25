'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Flame, Calendar, CheckCircle2, ArrowRight, BookOpen } from 'lucide-react';

const CRASH_COURSES = [
  {
    title: 'Class 10th Board Crash Course',
    board: 'CBSE • Mathematics & Science',
    duration: 'Fast-Track Board Revision',
    highlights: ['NCERT + PYQs Complete Revision', 'Weekly Chapter & Full Syllabus Tests', '1-on-1 Doubt Resolution'],
  },
  {
    title: 'Class 12th Maths Crash Course',
    board: 'CBSE • Mathematics',
    duration: 'Fast-Track Board Revision',
    highlights: ['Calculus, Vectors & 3D Geometry', 'Timed Board Sample Papers', 'Direct Google Meet Doubt Solving'],
  },
  {
    title: 'Class 8th & 9th Foundation Sprint',
    board: 'CBSE / ICSE • Maths & Science',
    duration: 'Concept Booster Batch',
    highlights: ['8-Student Small Batch', 'Worksheet of Each Chapter', 'Weekly Tests & Feedback'],
  },
];

export default function CrashCoursesPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar />

      <section className="py-14 md:py-20 bg-white border-b border-[#EADBC8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF6EE] border border-[#EADBC8] text-xs font-bold text-[#C8521A] mb-4">
            <Flame className="w-4 h-4" />
            <span>CRASH COURSES</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#2D1C12] tracking-tight">
            Focused Board Crash Courses
          </h1>
          <p className="text-sm sm:text-base text-[#6E5648] max-w-2xl mx-auto mt-3">
            High-impact revision batches designed to boost speed, accuracy, and board exam confidence.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {CRASH_COURSES.map((course) => (
            <div
              key={course.title}
              className="bg-white rounded-3xl border border-[#EADBC8] p-6 shadow-sm flex flex-col justify-between space-y-6"
            >
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#EADBC8] text-[11px] font-bold text-[#C8521A]">
                  <BookOpen className="w-3.5 h-3.5" />
                  {course.duration}
                </span>
                <h2 className="text-xl font-extrabold text-[#2D1C12]">{course.title}</h2>
                <p className="text-xs font-semibold text-[#7D6456]">{course.board}</p>

                <ul className="space-y-2 pt-2">
                  {course.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-xs text-[#5A3F31] font-medium">
                      <CheckCircle2 className="w-4 h-4 text-[#C8521A] shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href="/book-class"
                className="w-full py-3.5 px-4 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all"
              >
                <Calendar className="w-4 h-4" />
                <span>Book a Free Demo Class</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}
