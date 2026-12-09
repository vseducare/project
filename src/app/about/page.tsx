'use client';

import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { GraduationCap, Award, Users, BookOpen, Calendar, ArrowRight } from 'lucide-react';

const FACULTY_PLACEHOLDERS = [
  {
    name: 'Mathematics Faculty',
    role: 'Classes 6th – 12th • CBSE & ICSE',
    bio: 'Faculty profile details will be updated soon. Specialized in conceptual clarity, board exam strategy, and problem-solving.',
    tag: 'Mathematics',
  },
  {
    name: 'Science Faculty',
    role: 'Classes 6th – 10th • Physics, Chemistry & Biology',
    bio: 'Faculty profile details will be updated soon. Focused on NCERT mastery, diagrams, and numericals.',
    tag: 'Science',
  },
  {
    name: 'Test Series & Doubt Mentor',
    role: 'Weekly Tests & 1-on-1 Doubt Resolution',
    bio: 'Faculty profile details will be updated soon. Dedicated to personalized test analysis and accuracy improvement.',
    tag: 'Mentorship',
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar />

      <section className="py-14 md:py-20 bg-white border-b border-[#EADBC8]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF6EE] border border-[#EADBC8] text-xs font-bold text-[#C8521A] mb-4">
            <GraduationCap className="w-4 h-4" />
            <span>ABOUT VS EDUCARE</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-[#2D1C12] tracking-tight">
            Meet Our Faculty
          </h1>
          <p className="text-sm sm:text-base text-[#6E5648] max-w-2xl mx-auto mt-3">
            Dedicated mentors committed to focused learning, small-batch attention, and strong academic fundamentals for Classes 6th to 12th.
          </p>
        </div>
      </section>

      <section className="py-14 md:py-16 flex-1">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FACULTY_PLACEHOLDERS.map((faculty) => (
              <div
                key={faculty.name}
                className="bg-white rounded-3xl border border-[#EADBC8] p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="w-16 h-16 rounded-2xl bg-[#FAF6EE] border border-[#EADBC8] flex items-center justify-center text-[#C8521A] mb-4">
                    <Users className="w-8 h-8" />
                  </div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#EADBC8] text-[11px] font-bold text-[#C8521A] mb-2">
                    {faculty.tag}
                  </span>
                  <h2 className="text-xl font-extrabold text-[#2D1C12]">{faculty.name}</h2>
                  <p className="text-xs font-semibold text-[#7D6456] mt-1">{faculty.role}</p>
                  <p className="text-sm text-[#6E5648] mt-3 leading-relaxed">{faculty.bio}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F2ECE1] flex items-center gap-2 text-xs font-bold text-[#2D1C12]">
                  <Award className="w-4 h-4 text-[#C8521A]" />
                  <span>Details Coming Soon</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 bg-[#2D1C12] text-white rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#F59E0B] uppercase tracking-wider">
                <BookOpen className="w-4 h-4" />
                <span>Experience Our Teaching</span>
              </div>
              <h3 className="text-2xl font-extrabold">Book a Free Demo Class Today</h3>
              <p className="text-sm text-[#E8D8C3]">
                Meet our faculty live in a 1-on-1 or small-batch demo session before enrolling.
              </p>
            </div>
            <a
              href="/book-class"
              className="px-6 py-3.5 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm flex items-center gap-2 shrink-0 transition-all"
            >
              <Calendar className="w-4 h-4" />
              <span>Book a Free Demo Class</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
