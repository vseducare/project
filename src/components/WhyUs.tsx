'use client';

import React from 'react';
import { Users, MessageSquare, TrendingUp } from 'lucide-react';

export default function WhyUs() {
  const avatarInitials = ['A', 'R', 'S', 'K', 'P', 'N', 'V', 'D', 'M', 'I', 'T', 'Y'];

  return (
    <section id="why-us" className="py-16 sm:py-24 bg-[#F7F3EB] relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="relative mb-14 sm:mb-16">
          <div className="max-w-2xl">
            <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] block mb-2">
              THE VS EDUCARE DIFFERENCE
            </span>
            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif-heading text-[#2D1C12] tracking-tight leading-tight">
              Teaching with{' '}
              <span className="font-editorial text-[#C8521A] font-normal italic pr-1">
                heart.
              </span>
              <br />
              Learning with purpose.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#5A3F31] font-normal leading-relaxed">
              We go beyond the textbook to build confidence, curiosity, and a habit of asking why.
            </p>
          </div>

          {/* Right handwriting annotation with checkmark */}
          <div className="hidden lg:block absolute right-4 top-1/2 -translate-y-1/2 font-editorial text-sm text-[#7D6456] select-none">
            not just another tuition class <span className="text-[#C8521A]">✓</span>
          </div>
        </div>

        {/* 3 Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {/* Card 01: Small Batches */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-[#8D7364]">01</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif-heading text-[#2D1C12] leading-snug">
                Small batches. <br />
                Big attention.
              </h3>

              <p className="text-xs sm:text-sm text-[#7D6456] leading-relaxed">
                Small batches mean no one gets lost in the crowd and every student receives big attention.
              </p>
            </div>

            {/* 12 Avatars Visual */}
            <div className="pt-4 grid grid-cols-6 gap-2">
              {avatarInitials.map((initial, idx) => (
                <div
                  key={idx}
                  className="aspect-square rounded-full bg-[#F7F3EB] text-[#2D1C12] text-xs font-bold flex items-center justify-center border border-[#E8E0D2]"
                >
                  {initial}
                </div>
              ))}
            </div>
          </div>

          {/* Card 02: Doubts Don't Wait (Deep Chocolate Brown Card #2D1C12) */}
          <div className="bg-[#2D1C12] text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#FCEFDF] text-[#7A3614] flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-[#8D7364]">02</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif-heading text-white leading-snug">
                Doubts don't wait. <br />
                Neither do we.
              </h3>

              <p className="text-xs sm:text-sm text-[#D5C3AA] leading-relaxed">
                Send a question anytime and get personal support from your teacher.
              </p>
            </div>

            {/* Chat Bubbles Mockup */}
            <div className="pt-2 space-y-2">
              <div className="bg-[#3A2418] text-[#EDE3D6] text-xs px-3.5 py-2.5 rounded-2xl rounded-bl-xs inline-block max-w-[85%] font-medium">
                Sir, why does this become negative?
              </div>
              <div className="flex justify-end">
                <div className="bg-[#FCEFDF] text-[#2D1C12] text-xs px-3.5 py-2.5 rounded-2xl rounded-br-xs inline-block max-w-[85%] font-bold">
                  Great question! Let's break it down...
                </div>
              </div>
            </div>
          </div>

          {/* Card 03: Progress You Can See */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xs flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-full bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono font-bold text-[#8D7364]">03</span>
              </div>

              <h3 className="text-xl sm:text-2xl font-serif-heading text-[#2D1C12] leading-snug">
                Progress you <br />
                can actually see.
              </h3>

              <p className="text-xs sm:text-sm text-[#7D6456] leading-relaxed">
                Weekly insights keep students motivated and parents informed.
              </p>
            </div>

            {/* Rising Bar Chart Visual */}
            <div className="pt-4 flex items-end gap-2.5 h-20">
              <div className="w-full bg-[#EFE5D8] rounded-t-lg h-[30%]"></div>
              <div className="w-full bg-[#EFE5D8] rounded-t-lg h-[45%]"></div>
              <div className="w-full bg-[#EFE5D8] rounded-t-lg h-[60%]"></div>
              <div className="w-full bg-[#EFE5D8] rounded-t-lg h-[75%]"></div>
              <div className="w-full bg-[#C8521A] rounded-t-lg h-[90%]"></div>
              <div className="w-full bg-[#C8521A] rounded-t-lg h-[100%]"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
