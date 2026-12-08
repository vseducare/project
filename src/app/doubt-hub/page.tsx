'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import DoubtHub from '@/components/DoubtHub';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { NoteItem } from '@/types';
import { MessageSquare, Sparkles, CheckCircle, HelpCircle } from 'lucide-react';

export default function DoubtHubPage() {
  const [cartItems, setCartItems] = useState<NoteItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          if (id === 'doubt-hub') return;
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
        onSelectBatchQuick={() => {
          window.location.href = '/courses';
        }}
        cartCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Header */}
      <section className="pt-12 sm:pt-16 pb-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="max-w-3xl">
          <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full border border-[#F2DECD]">
            DOUBT OPTION
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif-heading text-[#2D1C12] mt-3 leading-tight">
            Stuck on a tricky problem? <br />
            Ask your teacher anytime.
          </h1>
          <p className="text-sm sm:text-base text-[#7D6456] mt-3">
            Submit your doubts with step-by-step working. Our subject teachers respond with annotated solutions, video explanations, and complete concept clarity.
          </p>
        </div>

        {/* 3 Metric Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
          <div className="bg-white p-4 rounded-2xl border border-[#E8E0D2] flex items-center gap-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2D1C12] block">Direct Doubt Option</span>
              <span className="text-[11px] text-[#7D6456]">Ask questions via web portal or WhatsApp</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E8E0D2] flex items-center gap-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-[#EAF4EE] text-[#1F6E4A] flex items-center justify-center shrink-0">
              <CheckCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2D1C12] block">100% Teacher Answered</span>
              <span className="text-[11px] text-[#7D6456]">No generic AI bots, verified faculty</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-[#E8E0D2] flex items-center gap-3 shadow-2xs">
            <div className="w-10 h-10 rounded-xl bg-[#FDF3E3] text-[#B87314] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-[#2D1C12] block">Step-by-step Working</span>
              <span className="text-[11px] text-[#7D6456]">Formula derivation + exam tips</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main DoubtHub Component */}
      <DoubtHub />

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
