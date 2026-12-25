'use client';

import React, { useState, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Tablet,
  Sparkles,
  TrendingUp,
  Monitor,
  Calendar,
  Users,
} from 'lucide-react';
import { BATCH_BANNER_SLIDES, POPULAR_BATCHES_LIST } from '@/data/mockData';
import { BoardType, ClassLevel, SubjectName } from '@/types';

interface BatchAnnouncementsProps {
  onSelectBatch: (batchInfo: {
    board: BoardType;
    classLevel: ClassLevel;
    subjects: SubjectName[];
  }) => void;
}

export default function BatchAnnouncements({ onSelectBatch }: BatchAnnouncementsProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev === BATCH_BANNER_SLIDES.length - 1 ? 0 : prev + 1));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? BATCH_BANNER_SLIDES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev === BATCH_BANNER_SLIDES.length - 1 ? 0 : prev + 1));
  };

  const slide = BATCH_BANNER_SLIDES[currentSlide];

  const getIcon = (type: string) => {
    switch (type) {
      case 'tablet':
        return Tablet;
      case 'sparkles':
        return Sparkles;
      case 'trending':
        return TrendingUp;
      case 'monitor':
        return Monitor;
      case 'calendar':
        return Calendar;
      case 'users':
      default:
        return Users;
    }
  };

  return (
    <section id="updates" className="py-12 sm:py-16 bg-[#F7F3EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Main Banner Card */}
        <div className="relative rounded-3xl overflow-hidden shadow-xl bg-[#C8521A] min-h-[420px] sm:min-h-[440px] flex flex-col justify-between">
          <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
            {/* Left Content (7 cols) */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 text-white flex flex-col justify-between z-10">
              <div className="space-y-4">
                {/* Tag */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-white text-[11px] font-bold tracking-wider uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  {slide.tag}
                </div>

                {/* Big Title with Editorial Serif */}
                <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif-heading tracking-tight leading-tight">
                  {slide.title} <br />
                  <span className="font-editorial text-[#FFF3CD] font-normal italic">
                    {slide.titleAccent}
                  </span>
                </h2>

                <p className="text-white/90 text-sm sm:text-base max-w-lg leading-relaxed">
                  {slide.description}
                </p>
              </div>

              {/* Actions & Date */}
              <div className="pt-6 sm:pt-8 flex flex-wrap items-center gap-4">
                <button
                  onClick={() =>
                    onSelectBatch({
                      board: slide.board,
                      classLevel: slide.classLevel,
                      subjects: slide.subjects,
                    })
                  }
                  className="px-6 py-3 rounded-full bg-[#FFF3CD] hover:bg-[#FFE099] text-[#2D1C12] font-bold text-xs sm:text-sm transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  <span>Book a free demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-2 text-white/90 text-xs sm:text-sm font-medium">
                  <Calendar className="w-4 h-4 text-white" />
                  <span>{slide.startDate}</span>
                </div>
              </div>

              {/* Slider Controls */}
              <div className="pt-6 flex items-center gap-3">
                <button
                  onClick={prevSlide}
                  className="w-8 h-8 rounded-full border border-white/30 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
                  aria-label="Previous slide"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="flex gap-1.5">
                  {BATCH_BANNER_SLIDES.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        currentSlide === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/40'
                      }`}
                    />
                  ))}
                </div>
                <button
                  onClick={nextSlide}
                  className="w-8 h-8 rounded-full border border-white/30 hover:bg-white/20 flex items-center justify-center text-white transition cursor-pointer"
                  aria-label="Next slide"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Photo (5 cols) */}
            <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#C8521A] via-transparent to-transparent lg:w-32"></div>

              {/* VS Logo in top right corner of banner */}
              <div className="absolute top-6 right-6 text-white font-serif font-black text-2xl tracking-tight drop-shadow-md select-none">
                VS
              </div>
            </div>
          </div>

          {/* Floating Circle Badge at intersection */}
          <div className="hidden lg:flex absolute top-1/2 left-[58%] -translate-x-1/2 -translate-y-1/2 w-24 h-24 rounded-full bg-[#FCEFDF] text-[#7A3614] flex-col items-center justify-center font-black text-center shadow-xl border-4 border-[#F7F3EB] z-20">
            <span className="text-[10px] tracking-wider uppercase opacity-80 leading-none">
              CLASSES
            </span>
            <span className="text-xl leading-tight font-black">{slide.badge}</span>
          </div>
        </div>

        {/* Popular Batches Overlapping Container (Interconnected with Course Configurator!) */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-[#E8E0D2]">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] block mb-1">
                POPULAR BATCHES
              </span>
              <h3 className="text-xl sm:text-2xl font-serif-heading text-[#2D1C12]">
                Choose a batch to get started
              </h3>
            </div>
            <button
              onClick={() => {
                const el = document.getElementById('courses');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-xs sm:text-sm font-semibold text-[#5A3F31] hover:text-[#C8521A] flex items-center gap-1.5 transition cursor-pointer self-start sm:self-auto"
            >
              <span>View all batches</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* 6 Batch Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {POPULAR_BATCHES_LIST.map((item) => {
              const Icon = getIcon(item.iconType);
              return (
                <div
                  key={item.id}
                  onClick={() =>
                    onSelectBatch({
                      board: item.board,
                      classLevel: item.classLevel,
                      subjects: item.subjects,
                    })
                  }
                  className="bg-[#F7F3EB] hover:bg-[#FCEFDF] border border-[#E8E0D2] hover:border-[#C8521A] p-4 rounded-2xl transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-pointer flex flex-col justify-between min-h-[140px] group"
                >
                  <div className="space-y-2">
                    <div className="w-8 h-8 rounded-lg bg-white flex items-center justify-center shadow-2xs border border-[#E8E0D2]">
                      <Icon className="w-4 h-4 text-[#C8521A]" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs sm:text-[13px] text-[#2D1C12] leading-snug">
                        {item.title}
                      </h4>
                      <p className="text-[10px] sm:text-[11px] text-[#7D6456] font-medium mt-0.5">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <ArrowRight className="w-3.5 h-3.5 text-[#8D7364] group-hover:text-[#C8521A] group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
