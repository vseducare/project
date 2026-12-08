'use client';

import React from 'react';
import { ArrowRight, Play, TrendingUp, Sparkles, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/siteConfig';

interface HeroProps {
  onExploreCourses: () => void;
  onSeeHowItWorks: () => void;
}

export default function Hero({ onExploreCourses, onSeeHowItWorks }: HeroProps) {
  return (
    <section id="hero" className="relative pt-10 pb-16 sm:pb-24 overflow-hidden bg-[#F7F3EB]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          {/* Left Column: Text & CTAs */}
          <div className="lg:col-span-7 space-y-6 sm:space-y-8">
            {/* Top Admissions Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FCEFDF] text-[#7A3614] text-xs font-semibold tracking-wide border border-[#F2DECD]">
              <Sparkles className="w-3.5 h-3.5 text-[#C8521A]" />
              <span>Admissions open for 2026 batches</span>
            </div>

            {/* Main Headline (Replacing 'Tuition' as requested!) */}
            <div className="space-y-1">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-serif-heading text-[#2D1C12] tracking-tight leading-[1.08]">
                Focused Learning <br />
                that makes things <br />
                <span className="font-editorial text-[#C8521A] font-normal italic pr-2">
                  click.
                </span>
              </h1>
            </div>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-[#5A3F31] max-w-xl leading-relaxed font-normal">
              Small batches, clear concepts, and a teacher who knows every student by name.
              For Classes 6–12 across CBSE, ICSE &amp; international boards.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onExploreCourses}
                className="px-6 py-3.5 rounded-xl bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm shadow-md shadow-[#C8521A]/20 transition-all hover:scale-[1.02] flex items-center gap-2 cursor-pointer"
              >
                <span>Explore courses</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppUrl(
                  'Hi VS Educare! New Admission Enquiry:\nName:\nClass (6-12):\nBoard (CBSE/ICSE/International):\nPhone No:'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3.5 rounded-xl bg-[#EAF4EE] hover:bg-[#1F6E4A] text-[#18573B] hover:text-white border border-[#C6E0D1] hover:border-[#1F6E4A] font-bold text-sm shadow-xs transition-all hover:scale-[1.02] flex items-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Enquiry</span>
              </a>

              <button
                onClick={onSeeHowItWorks}
                className="px-4 py-3.5 rounded-xl bg-white hover:bg-[#FAF7F2] text-[#2D1C12] font-bold text-sm border border-[#E8E0D2] shadow-xs transition flex items-center gap-2 cursor-pointer"
              >
                <div className="w-5 h-5 rounded-full bg-[#FCEFDF] flex items-center justify-center text-[#C8521A]">
                  <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                </div>
                <span>How it works</span>
              </button>
            </div>

            {/* Social Proof Avatars */}
            <div className="pt-4 flex items-center gap-3">
              <div className="flex -space-x-2">
                <span className="w-8 h-8 rounded-full bg-[#FCEFDF] text-[#7A3614] text-[10px] font-black flex items-center justify-center border-2 border-white">
                  AK
                </span>
                <span className="w-8 h-8 rounded-full bg-[#EAE0D0] text-[#5A3F31] text-[10px] font-black flex items-center justify-center border-2 border-white">
                  RM
                </span>
                <span className="w-8 h-8 rounded-full bg-[#FCEFDF] text-[#5A3F31] text-[10px] font-black flex items-center justify-center border-2 border-white">
                  PS
                </span>
                <span className="w-8 h-8 rounded-full bg-[#F2DECD] text-[#2D1C12] text-[9px] font-black flex items-center justify-center border-2 border-white">
                  +99
                </span>
              </div>
              <div className="text-xs text-[#7D6456] font-medium">
                <strong className="text-[#2D1C12] font-bold">4.9/5</strong> from students &amp; parents
              </div>
            </div>
          </div>

          {/* Right Column: Hero Visual with Arch and Floating Cards */}
          <div className="lg:col-span-5 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[420px] sm:max-w-[460px]">
              {/* Terracotta Arch Background */}
              <div className="absolute inset-0 bg-[#C8521A] rounded-t-full rounded-b-3xl translate-x-3 translate-y-3 opacity-90"></div>

              {/* Main Student Photo Container */}
              <div className="relative rounded-t-full rounded-b-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#EFE8DC] aspect-[4/5]">
                <img
                  src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80"
                  alt="Student learning with VS Educare"
                  className="w-full h-full object-cover object-center"
                />

                <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#2D1C12]/45 to-transparent pointer-events-none"></div>
              </div>

              {/* Floating Card 1: Average score growth (Top Left) */}
              <div className="absolute top-24 -left-6 sm:-left-8 bg-white/95 backdrop-blur-md rounded-2xl p-3 sm:p-3.5 shadow-xl border border-[#E8E0D2] flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EAF4EE] text-[#1F6E4A] flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] text-[#7D6456] font-medium">Average score growth</div>
                  <div className="text-sm font-black text-[#2D1C12]">+24%</div>
                </div>
              </div>

              {/* Floating Card 2: Live class indicator (Bottom Right) */}
              <div className="absolute bottom-6 right-2 sm:-right-4 bg-white/95 backdrop-blur-md rounded-2xl p-3 shadow-xl border border-[#E8E0D2] flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8521A] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C8521A]"></span>
                  </span>
                  <div>
                    <div className="text-xs font-bold text-[#2D1C12]">Live class</div>
                    <div className="text-[10px] text-[#7D6456]">Science · Class 9</div>
                  </div>
                </div>
                <button
                  onClick={onExploreCourses}
                  className="px-3 py-1 rounded-lg bg-[#FCEFDF] hover:bg-[#C8521A] hover:text-white text-[#7A3614] text-xs font-bold transition-colors cursor-pointer ml-1"
                >
                  Join
                </button>
              </div>

              {/* Handwriting Annotation bottom left */}
              <div className="absolute -bottom-8 left-4 text-xs font-editorial text-[#7D6456] tracking-wide select-none">
                learn without limits ↗
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
