'use client';

import React, { useState } from 'react';
import { NOTES_CATALOG } from '@/data/mockData';
import { NoteItem } from '@/types';
import { Star, Check, X, Download, ShoppingBag, Eye, ArrowRight } from 'lucide-react';
import PaymentModal from './PaymentModal';
import { useCart } from '@/context/CartContext';

interface NotesStoreProps {
  cartItems?: NoteItem[];
  onAddToCart?: (note: NoteItem) => void;
  onOpenCart?: () => void;
}

export default function NotesStore({
  cartItems: cartItemsProp,
  onAddToCart: onAddToCartProp,
  onOpenCart: onOpenCartProp,
}: NotesStoreProps) {
  const cart = useCart();
  const cartItems = cartItemsProp && cartItemsProp.length > 0 ? cartItemsProp : cart.items;
  const onAddToCart = (note: NoteItem) => {
    cart.addToCart(note);
    if (onAddToCartProp && cartItemsProp) {
      onAddToCartProp(note);
    }
  };
  const onOpenCart = () => {
    cart.openCart();
    if (onOpenCartProp && cartItemsProp) {
      onOpenCartProp();
    }
  };
  const [selectedSubject, setSelectedSubject] = useState<string>('All');
  const [previewNote, setPreviewNote] = useState<NoteItem | null>(null);
  const [activePaymentNote, setActivePaymentNote] = useState<NoteItem | null>(null);

  const filteredNotes = NOTES_CATALOG.filter((note) => {
    if (selectedSubject !== 'All' && note.subject !== selectedSubject) return false;
    return true;
  });

  const isItemInCart = (id: string) => cartItems.some((item) => item.id === id);

  const handleCartClick = (note: NoteItem) => {
    if (onAddToCart) {
      onAddToCart(note);
    }
  };

  return (
    <section id="notes" className="py-16 sm:py-20 bg-[#F7F3EB] border-t border-[#E8E0D2]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with Minimal Text */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-[#C8521A] block mb-1">
              REVISION NOTES
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif-heading text-[#2D1C12] tracking-tight">
              Study Notes.
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#7D6456]">
              Topper notes &amp; formula sheets. Instant PDF download.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Subject Filters */}
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-2xl border border-[#E8E0D2] shadow-2xs">
              {['All', 'Maths', 'Science', 'Social Science'].map((sub) => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    selectedSubject === sub
                      ? 'bg-[#2D1C12] text-white shadow-xs'
                      : 'text-[#5A3F31] hover:bg-[#FCEFDF]'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>

            {/* View Cart Pill in Notes Section */}
            {onOpenCart && (
              <button
                onClick={onOpenCart}
                className="px-3.5 py-2 rounded-2xl bg-[#C8521A] hover:bg-[#B44613] text-white text-xs font-bold transition flex items-center gap-2 cursor-pointer shadow-xs ml-auto sm:ml-0"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Cart ({cartItems.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Notes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredNotes.map((note) => {
            const inCart = isItemInCart(note.id);

            return (
              <div
                key={note.id}
                className="bg-white rounded-3xl p-5 border border-[#E8E0D2] shadow-xs flex flex-col justify-between hover:shadow-md hover:-translate-y-1 transition-all group"
              >
                <div>
                  <div className="flex items-center justify-between text-[11px] font-bold mb-3">
                    <span className="bg-[#F7F3EB] border border-[#E8E0D2] text-[#2D1C12] px-2.5 py-0.5 rounded-full text-[10px]">
                      {note.board} · Class {note.classLevel}
                    </span>
                    <span className="text-[#B87314] font-bold flex items-center gap-1 text-[11px]">
                      <Star className="w-3.5 h-3.5 fill-[#C89B54] text-[#C89B54]" /> {note.rating}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-[#2D1C12] leading-snug group-hover:text-[#C8521A] transition-colors">
                    {note.title}
                  </h3>
                  <span className="text-[11px] text-[#7D6456] block mt-1">
                    {note.pages} pages · {note.chaptersCount} chapters
                  </span>

                  <ul className="mt-4 space-y-1.5 text-xs text-[#5A3F31]">
                    {note.highlights.slice(0, 3).map((h, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#C8521A] shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-[#F2ECE1]">
                  <div className="flex items-baseline justify-between mb-3">
                    <div>
                      <span className="text-2xl font-black text-[#2D1C12]">₹{note.price}</span>
                      <span className="text-xs text-[#8D7364] line-through ml-1.5">
                        ₹{note.originalPrice}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-[#18573B] bg-[#EAF4EE] px-2 py-0.5 rounded-full">
                      Instant PDF
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setPreviewNote(note)}
                      className="py-2.5 text-center text-xs font-bold border border-[#E8E0D2] rounded-xl hover:bg-[#F7F3EB] text-[#2D1C12] cursor-pointer transition"
                    >
                      Preview
                    </button>
                    <button
                      onClick={() => handleCartClick(note)}
                      className={`py-2.5 px-2 text-center text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs ${
                        inCart
                          ? 'bg-[#1F6E4A] hover:bg-[#18573B] text-white'
                          : 'bg-[#C8521A] hover:bg-[#B44613] text-white'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      <span>{inCart ? 'In Cart ✓' : 'Add to Cart'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sample Preview Modal */}
      {previewNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 animate-in zoom-in-95 border border-[#E8E0D2]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase text-[#C8521A] bg-[#FCEFDF] px-2.5 py-1 rounded-full">
                Sample preview
              </span>
              <button
                onClick={() => setPreviewNote(null)}
                className="text-[#8D7364] hover:text-[#2D1C12] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <h3 className="font-bold text-base text-[#2D1C12]">{previewNote.title}</h3>
            <div className="space-y-2 text-xs text-[#5A3F31] bg-[#F7F3EB] p-4 rounded-2xl border border-[#E8E0D2]">
              <span className="font-bold text-[#2D1C12] block text-[11px]">
                Topics &amp; Formulas:
              </span>
              {previewNote.previewPages.map((p, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C8521A]"></span>
                  <span>{p}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-2xl font-black text-[#2D1C12]">₹{previewNote.price}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    handleCartClick(previewNote);
                    setPreviewNote(null);
                  }}
                  className="px-4 py-2.5 bg-[#C8521A] hover:bg-[#B44613] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>
                    {isItemInCart(previewNote.id) ? 'In Cart' : 'Add to Cart'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes Payment QR Modal (direct buy fallback) */}
      {activePaymentNote && (
        <PaymentModal
          isOpen={true}
          onClose={() => setActivePaymentNote(null)}
          title="Buy Study Notes"
          subtitle={activePaymentNote.title}
          amount={activePaymentNote.price}
          itemType="notes"
          details={{
            noteTitle: activePaymentNote.title,
            notePages: activePaymentNote.pages,
          }}
        />
      )}
    </section>
  );
}
