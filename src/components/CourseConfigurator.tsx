'use client';

import React, { useState, useEffect } from 'react';
import { BoardType, ClassLevel, BatchMode, SubjectName } from '@/types';
import { calculateSubjectPricing } from '@/data/mockData';
import {
  Check,
  ArrowRight,
  Laptop,
  Users,
  Calendar,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import PaymentModal from './PaymentModal';

interface CourseConfiguratorProps {
  initialBoard?: BoardType;
  initialClass?: ClassLevel;
  initialSubjects?: SubjectName[];
}

const DEFAULT_SUBJECTS: SubjectName[] = ['Maths', 'Science'];

export default function CourseConfigurator({
  initialBoard = 'CBSE',
  initialClass = 6,
  initialSubjects = DEFAULT_SUBJECTS,
}: CourseConfiguratorProps) {
  const { isAuthenticated } = useAuth();
  const [board, setBoard] = useState<BoardType>(initialBoard);
  const [classLevel, setClassLevel] = useState<ClassLevel>(initialClass);
  const [selectedSubjects, setSelectedSubjects] = useState<SubjectName[]>(initialSubjects);
  const [batchMode, setBatchMode] = useState<BatchMode>('online');
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const initialSubjectsKey = initialSubjects.join(',');

  // Synchronize when parent passes new pre-selected batch
  useEffect(() => {
    if (initialBoard) setBoard(initialBoard);
  }, [initialBoard]);

  useEffect(() => {
    if (initialClass) {
      setClassLevel(initialClass);
      if (initialClass >= 11) {
        setSelectedSubjects(['Maths']);
      }
    }
  }, [initialClass]);

  useEffect(() => {
    if (initialSubjects && initialSubjects.length > 0) {
      if (classLevel >= 11) {
        setSelectedSubjects(['Maths']);
      } else {
        setSelectedSubjects(initialSubjects);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialSubjectsKey, classLevel]);

  const handleClassChange = (newClass: ClassLevel) => {
    setClassLevel(newClass);
    if (newClass >= 11) {
      setSelectedSubjects(['Maths']);
    }
  };

  const toggleSubject = (subject: SubjectName) => {
    if (classLevel >= 11) {
      setSelectedSubjects(['Maths']);
      return;
    }
    if (selectedSubjects.includes(subject)) {
      if (selectedSubjects.length === 1) return; // Keep at least one subject
      setSelectedSubjects(selectedSubjects.filter((s) => s !== subject));
    } else {
      setSelectedSubjects([...selectedSubjects, subject]);
    }
  };

  const pricing = calculateSubjectPricing(selectedSubjects, classLevel, board, batchMode);

  return (
    <section id="courses" className="py-16 sm:py-24 bg-[#F7F3EB] border-t border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Focused Learning & Academic Still Life Graphic (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <h2 className="text-4xl sm:text-5xl lg:text-6xl font-serif-heading text-[#2D1C12] leading-[1.12]">
                Focused Learning <br />
                for School Success
              </h2>
              <div className="w-14 h-1 bg-[#C8521A] mt-3 mb-4 rounded-full"></div>
              <p className="font-editorial text-2xl sm:text-3xl text-[#5A3F31] leading-relaxed">
                Choose your course <br />
                and book in minutes.
              </p>
            </div>

            {/* Academic Still-Life Visual matching the photo */}
            <div className="relative pt-6 max-w-md">
              {/* Formula Doodles behind books */}
              <div className="absolute top-2 right-6 text-[#7D6456] font-mono text-xs select-none space-y-1">
                <div className="text-[13px] font-bold text-[#5A3F31]">a² + b² = c²</div>
                <div className="flex justify-end pr-2 text-[#7D6456] text-base">⚛</div>
              </div>

              {/* Still-Life Container */}
              <div className="bg-[#EFE8DC] rounded-3xl p-6 sm:p-8 border border-[#E4D7C4] shadow-inner relative overflow-hidden">
                <div className="flex items-end justify-between gap-4">
                  {/* Brass Globe visual */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-[#C79A5E] bg-[#E8D4B4] relative flex items-center justify-center shadow-md shrink-0">
                    <div className="w-12 h-12 rounded-full border border-[#7A3614] opacity-60"></div>
                    <div className="w-full h-0.5 bg-[#7A3614] absolute"></div>
                    <span className="text-[10px] font-bold text-[#2D1C12] z-10">CBSE</span>
                  </div>

                  {/* 3 Vintage Stacked Books */}
                  <div className="flex-1 space-y-1.5 max-w-[210px]">
                    {/* Top Book: Mathematics */}
                    <div className="bg-[#C8521A] text-[#FFFFFF] py-2 px-3 rounded-md shadow-md text-xs font-serif font-bold text-center tracking-wider border-l-4 border-[#9A390E]">
                      Mathematics
                    </div>
                    {/* Middle Book: Science */}
                    <div className="bg-[#452D21] text-[#FFFFFF] py-2.5 px-3 rounded-md shadow-md text-xs font-serif font-bold text-center tracking-wider border-l-4 border-[#3A2418]">
                      Science
                    </div>
                  </div>

                  {/* Pen/Pencil Cup */}
                  <div className="w-10 h-14 bg-[#EFE8DC] border-2 border-[#D5C3AA] rounded-t-lg shadow-sm flex items-start justify-center pt-1 gap-0.5 shrink-0">
                    <div className="w-1 h-8 bg-[#C8521A] -rotate-6 rounded-xs"></div>
                    <div className="w-1 h-9 bg-[#2D1C12] rotate-3 rounded-xs"></div>
                    <div className="w-1 h-7 bg-[#C79A5E] -rotate-12 rounded-xs"></div>
                  </div>
                </div>

                <div className="w-full h-2 bg-[#D5C3AA] rounded-full mt-4"></div>
              </div>
            </div>
          </div>

          {/* Right Column: "Find Your Course" Card (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 shadow-xl shadow-[#2D1C12]/5 border border-[#E8E0D2]">
            {/* Card Header */}
            <div className="mb-6">
              <h3 className="text-2xl sm:text-3xl font-serif-heading text-[#2D1C12]">
                Find Your Course
              </h3>
              <div className="w-10 h-1 bg-[#C8521A] mt-2 rounded-full"></div>
            </div>

            <div className="space-y-6">
              {/* 1. Board Selection (Radio Pills) */}
              <div>
                <label className="text-xs font-bold text-[#5A3F31] block mb-2">
                  Board
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'CBSE', label: 'CBSE' },
                    { key: 'ICSE', label: 'ICSE' },
                    { key: 'International', label: 'International' },
                  ].map((b) => {
                    const isSelected = board === b.key;
                    return (
                      <button
                        key={b.key}
                        onClick={() => setBoard(b.key as BoardType)}
                        className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                          isSelected
                            ? 'bg-[#FCEFDF] border-[#C8521A] text-[#2D1C12] shadow-xs'
                            : 'bg-white border-[#E4D7C4] text-[#5A3F31] hover:border-[#CBB8A9]'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? 'border-[#C8521A] bg-[#C8521A]'
                              : 'border-[#D5C2B4]'
                          }`}
                        >
                          {isSelected && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white"></div>
                          )}
                        </div>
                        <span>{b.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Class Dropdown Selection */}
              <div>
                <label className="text-xs font-bold text-[#5A3F31] block mb-2">
                  Class
                </label>
                <div>
                  <select
                    value={classLevel}
                    onChange={(e) => handleClassChange(Number(e.target.value) as ClassLevel)}
                    className="w-full bg-white border border-[#E4D7C4] hover:border-[#CBB8A9] rounded-xl px-4 py-3 text-xs sm:text-sm font-bold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A] cursor-pointer shadow-2xs"
                  >
                    {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                      <option key={c} value={c}>
                        Class {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 3. Subjects Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-[#5A3F31]">
                    Subjects
                  </label>
                  {classLevel >= 11 && (
                    <span className="text-[11px] font-medium text-[#C8521A]">
                      Class {classLevel}: Maths specialization only
                    </span>
                  )}
                </div>
                <div className={`grid ${classLevel >= 11 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-2'} gap-3`}>
                  {(classLevel >= 11
                    ? [{ id: 'Maths' as SubjectName, label: 'Maths' }]
                    : [
                        { id: 'Maths' as SubjectName, label: 'Maths' },
                        { id: 'Science' as SubjectName, label: 'Science' },
                      ]
                  ).map((sub) => {
                    const isChecked = selectedSubjects.includes(sub.id as SubjectName);

                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => toggleSubject(sub.id as SubjectName)}
                        className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-all flex items-center justify-center sm:justify-start gap-2 cursor-pointer ${
                          isChecked
                            ? 'bg-[#FCEFDF] border-[#C8521A] text-[#2D1C12]'
                            : 'bg-white border-[#E4D7C4] text-[#5A3F31] hover:border-[#CBB8A9]'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 ${
                            isChecked
                              ? 'bg-[#C8521A] border-[#C8521A] text-white'
                              : 'border-[#D5C2B4] bg-white'
                          }`}
                        >
                          {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span>{sub.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Learning Mode Selector */}
              <div className="pt-1">
                <label className="text-xs font-bold text-[#5A3F31] block mb-2">
                  Learning Mode
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div
                    onClick={() => setBatchMode('online')}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      batchMode === 'online'
                        ? 'border-[#C8521A] bg-[#FCEFDF]'
                        : 'border-[#E4D7C4] bg-white hover:border-[#CBB8A9]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Laptop className="w-4 h-4 text-[#C8521A]" />
                      <div>
                        <span className="font-bold text-xs text-[#2D1C12] block">Online</span>
                        <span className="text-[10px] text-[#7D6456]">Google Meet Live</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-[#C8521A] bg-white/80 px-1.5 py-0.5 rounded">
                      15% Off
                    </span>
                  </div>

                  <div
                    onClick={() => setBatchMode('offline')}
                    className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                      batchMode === 'offline'
                        ? 'border-[#C8521A] bg-[#FCEFDF]'
                        : 'border-[#E4D7C4] bg-white hover:border-[#CBB8A9]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Users className="w-4 h-4 text-[#C8521A]" />
                      <div>
                        <span className="font-bold text-xs text-[#2D1C12] block">Offline</span>
                        <span className="text-[10px] text-[#7D6456]">Center Desk</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price & Book Course Button */}
              <div className="pt-4 border-t border-[#F2ECE1] space-y-3">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-[11px] text-[#7D6456] font-medium block">
                      Configured Plan: {board} • Class {classLevel} ({pricing.comboLabel})
                    </span>
                    <span className="text-[11px] text-[#C8521A] font-bold block">
                      ✓ {pricing.savingsText} • Notes &amp; Doubt Desk Included
                    </span>
                    <span className="text-[10px] text-[#7D6456] block mt-0.5">
                      Prices are subject to change and non-refundable for this course.
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl sm:text-3xl font-black text-[#2D1C12]">
                      ₹{pricing.monthly.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-[#7D6456] font-normal">/mo</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const courseId = classLevel === 9 ? '5' : String(classLevel);
                      const checkoutUrl = `/checkout?courseId=${courseId}&board=${encodeURIComponent(
                        board
                      )}&class=${classLevel}&subjects=${encodeURIComponent(
                        selectedSubjects.join(',')
                      )}&mode=${batchMode}&price=${pricing.monthly}`;
                      if (!isAuthenticated) {
                        window.location.href = `/login?next=${encodeURIComponent(checkoutUrl)}`;
                        return;
                      }
                      window.location.href = checkoutUrl;
                    }}
                    className="w-full py-4 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm sm:text-base rounded-xl shadow-lg shadow-[#C8521A]/20 transition-all hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Buy Course</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const mappedId =
                        classLevel === 12
                          ? '12'
                          : classLevel === 9
                          ? '5'
                          : classLevel === 8
                          ? '8'
                          : '10';
                      const bookUrl = `/book-class?courseId=${mappedId}`;
                      if (!isAuthenticated) {
                        window.location.href = `/login?next=${encodeURIComponent(bookUrl)}`;
                        return;
                      }
                      window.location.href = bookUrl;
                    }}
                    className="w-full py-4 bg-[#2D1C12] hover:bg-[#432B1D] text-white font-bold text-sm sm:text-base rounded-xl shadow-md transition-all hover:scale-[1.01] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>Book a Class</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment QR Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        title="Book Your Batch Seat"
        subtitle={`${board} • Class ${classLevel} • ${pricing.comboLabel}`}
        amount={pricing.monthly}
        itemType="course"
        details={{
          board,
          classLevel,
          comboLabel: pricing.comboLabel,
          batchMode,
          billingCycle: 'Monthly',
        }}
      />
    </section>
  );
}
