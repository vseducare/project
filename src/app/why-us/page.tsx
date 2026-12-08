'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import WhyUs from '@/components/WhyUs';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { NoteItem } from '@/types';
import { Heart, Users, MessageSquareCheck, Trophy, Sparkles, CheckCircle2 } from 'lucide-react';

export default function WhyUsPage() {
  const [cartItems, setCartItems] = useState<NoteItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          if (id === 'why-us') return;
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
        onSelectBatchQuick={() => {
          window.location.href = '/courses';
        }}
        cartCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Header */}
      <section className="pt-12 sm:pt-16 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="max-w-3xl">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
            THE VS EDUCARE ADVANTAGE
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif-heading text-[#2D1C12] mt-3 leading-tight">
            Teaching with heart. <br />
            Learning with purpose.
          </h1>
          <p className="text-sm sm:text-base text-[#7D6456] mt-3">
            We don&apos;t run crowded 50-student coaching factories. Small batches with big personal attention so that no question is ignored and no child feels left behind.
          </p>
        </div>

        {/* 4 Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-10">
          <div className="bg-white p-6 rounded-3xl border border-[#E8E0D2] shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center font-bold">
              01
            </div>
            <h3 className="font-bold text-base text-[#2D1C12]">Small Batches, Big Attention</h3>
            <p className="text-xs text-[#5A3F31] leading-relaxed">
              Every student gets called upon, actively answers questions, and receives direct teacher guidance in every session.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#E8E0D2] shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center font-bold">
              02
            </div>
            <h3 className="font-bold text-base text-[#2D1C12]">Zero Doubt Backlog</h3>
            <p className="text-xs text-[#5A3F31] leading-relaxed">
              Doubts don&apos;t wait for the next week. Send questions via WhatsApp or Doubt Hub and get clear teacher solutions.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#E8E0D2] shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center font-bold">
              03
            </div>
            <h3 className="font-bold text-base text-[#2D1C12]">Parent Partnership</h3>
            <p className="text-xs text-[#5A3F31] leading-relaxed">
              Real-time attendance, test score updates, and monthly feedback calls keep parents completely in the loop.
            </p>
          </div>

          <div className="bg-white p-6 rounded-3xl border border-[#E8E0D2] shadow-2xs space-y-3">
            <div className="w-10 h-10 rounded-2xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center font-bold">
              04
            </div>
            <h3 className="font-bold text-base text-[#2D1C12]">Board-Proven Results</h3>
            <p className="text-xs text-[#5A3F31] leading-relaxed">
              Over 94% of our Class 10 and Class 12 students achieved Distinction (85%+) in the 2025 board examinations.
            </p>
          </div>
        </div>
      </section>

      {/* Main WhyUs Component */}
      <WhyUs />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onRemoveItem={(id) => setCartItems((prev) => prev.filter((i) => i.id !== id))}
        onClearCart={() => setCartItems([])}
        onExploreNotes={() => {
          window.location.href = '/notes';
        }}
      />

      <Footer onFindBatch={() => {}} onNavigate={() => {}} />
    </main>
  );
}
