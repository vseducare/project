'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import BatchAnnouncements from '@/components/BatchAnnouncements';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { NoteItem } from '@/types';
import { Bell, Calendar, Sparkles, ArrowRight, Clock, Users } from 'lucide-react';

export default function UpdatesPage() {
  const [cartItems, setCartItems] = useState<NoteItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          if (id === 'updates') return;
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
            LIVE ADMISSIONS &amp; SCHEDULES
          </span>
          <h1 className="text-4xl sm:text-5xl font-serif-heading text-[#2D1C12] mt-3 leading-tight">
            Latest Batch Alerts &amp; Free Demo Dates
          </h1>
          <p className="text-sm sm:text-base text-[#7D6456] mt-3">
            Admissions for 2026 academic year are now open. Reserve your demo class or batch seat with small batches and big personal attention.
          </p>
        </div>
      </section>

      {/* Main Batch Carousel & Popular Batches */}
      <BatchAnnouncements
        onSelectBatch={(batchInfo) => {
          const params = new URLSearchParams({
            board: batchInfo.board,
            class: String(batchInfo.classLevel),
            subjects: batchInfo.subjects.join(','),
          });
          window.location.href = `/courses?${params.toString()}`;
        }}
      />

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
