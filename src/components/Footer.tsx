'use client';

import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { SITE_CONFIG } from '@/lib/siteConfig';

interface FooterProps {
  onFindBatch?: () => void;
  onNavigate?: (sectionId: string) => void;
}

export default function Footer({ onFindBatch, onNavigate }: FooterProps) {
  const handleFindBatch = () => {
    if (onFindBatch) onFindBatch();
    else window.location.href = '/courses';
  };

  return (
    <footer className="w-full">
      {/* Ready When You Are CTA Banner (Full width terracotta #C8521A) */}
      <div className="bg-[#C8521A] text-white py-16 sm:py-24 relative overflow-hidden text-center px-4">
        {/* Subtle decorative sparkle */}
        <div className="absolute top-8 left-1/4 text-white/30 pointer-events-none">
          <Sparkles className="w-8 h-8" />
        </div>

        <div className="max-w-4xl mx-auto space-y-4">
          <span className="text-xs font-black uppercase tracking-widest text-[#FFF3CD] block">
            READY WHEN YOU ARE.
          </span>

          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif-heading text-white tracking-tight leading-tight">
            Let&apos;s make this your <br />
            <span className="font-editorial text-white font-normal italic">
              best school year yet.
            </span>
          </h2>

          <div className="pt-6">
            <button
              onClick={handleFindBatch}
              className="px-8 py-3.5 rounded-xl bg-white hover:bg-[#FCEFDF] text-[#2D1C12] font-bold text-sm shadow-xl transition-all hover:scale-105 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Find your batch</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="pt-2">
            <span className="font-editorial text-xs sm:text-sm text-[#FFF3CD] select-none">
              First demo class is on us ✓
            </span>
          </div>
        </div>
      </div>

      {/* Main Footer Links (Light Beige #F7F3EB) */}
      <div className="bg-[#F7F3EB] border-t border-[#E8E0D2] py-14 sm:py-16 text-[#5A3F31] text-xs sm:text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            {/* Col 1: Brand (4 cols) */}
            <div className="md:col-span-4 space-y-4">
              <a href="/" className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white border border-[#E4D7C4] overflow-hidden flex items-center justify-center shadow-xs shrink-0">
                  <img
                    src={SITE_CONFIG.logoImage}
                    alt="VS Educare Logo"
                    className="w-full h-full object-contain p-0.5"
                  />
                </div>
                <div>
                  <h4 className="font-serif-heading text-base text-[#2D1C12] leading-none">
                    VS Educare
                  </h4>
                  <span className="text-[10px] text-[#7D6456]">learn everywhere • grow brighter</span>
                </div>
              </a>
              <p className="text-xs text-[#7D6456] max-w-xs leading-relaxed">
                Making learning personal, clear, and a little more joyful. Small batches across CBSE, ICSE &amp; International boards.
              </p>
            </div>

            {/* Col 2: Explore (2 cols) */}
            <div className="md:col-span-2 space-y-3">
              <h5 className="font-bold text-xs uppercase tracking-wider text-[#2D1C12]">Explore</h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="/courses" className="hover:text-[#C8521A] transition">
                    Courses
                  </a>
                </li>
                <li>
                  <a href="/why-us" className="hover:text-[#C8521A] transition">
                    Why VS Educare
                  </a>
                </li>
                <li>
                  <a href="/updates" className="hover:text-[#C8521A] transition">
                    Batch alerts
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Support (3 cols) */}
            <div className="md:col-span-3 space-y-3">
              <h5 className="font-bold text-xs uppercase tracking-wider text-[#2D1C12]">Support</h5>
              <ul className="space-y-2 text-xs">
                <li>
                  <a href="/student-portal" className="hover:text-[#C8521A] transition font-bold text-[#2D1C12]">
                    Student portal
                  </a>
                </li>
                <li>
                  <a href="/parent-portal" className="hover:text-[#C8521A] transition font-bold text-[#C8521A]">
                    Parent portal
                  </a>
                </li>
                <li>
                  <a href="/doubt-hub" className="hover:text-[#C8521A] transition">
                    Ask a doubt
                  </a>
                </li>
                <li>
                  <a href="/login" className="hover:text-[#C8521A] transition">
                    Portal Login (OTP)
                  </a>
                </li>
                <li>
                  <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:text-[#C8521A] transition">
                    Contact us
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Get in touch (3 cols) */}
            <div className="md:col-span-3 space-y-3">
              <h5 className="font-bold text-xs uppercase tracking-wider text-[#2D1C12]">
                Get in touch
              </h5>
              <div className="space-y-1.5 text-xs text-[#5A3F31]">
                <p>
                  <a href={`mailto:${SITE_CONFIG.supportEmail}`} className="hover:text-[#C8521A]">
                    {SITE_CONFIG.supportEmail}
                  </a>
                </p>
                <p>{SITE_CONFIG.whatsappDisplay}</p>
                <p className="text-[#8D7364] pt-1">Mon–Sat, 9 AM–8 PM</p>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#E8E0D2] text-[11px] text-[#8D7364] flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>© 2026 VS Educare. All rights reserved.</p>
            <div className="flex gap-4">
              <a href="/privacy" className="hover:text-[#C8521A] transition">Privacy</a>
              <a href="/terms" className="hover:text-[#C8521A] transition">Terms</a>
              <a href="/refund-policy" className="hover:text-[#C8521A] transition">Refund policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
