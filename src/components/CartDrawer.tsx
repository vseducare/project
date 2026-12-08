'use client';

import React, { useState } from 'react';
import { NoteItem } from '@/types';
import { X, Trash2, ShoppingBag, ArrowRight, ShieldCheck, Download } from 'lucide-react';
import PaymentModal from './PaymentModal';
import { useCart } from '@/context/CartContext';

interface CartDrawerProps {
  isOpen?: boolean;
  onClose?: () => void;
  items?: NoteItem[];
  onRemoveItem?: (id: string) => void;
  onClearCart?: () => void;
  onExploreNotes?: () => void;
}

export default function CartDrawer(props: CartDrawerProps) {
  const cart = useCart();
  const isOpen = props.isOpen !== undefined ? props.isOpen : cart.isCartOpen;
  const onClose = props.onClose || cart.closeCart;
  const items = props.items !== undefined ? props.items : cart.items;
  const onRemoveItem = props.onRemoveItem || cart.removeFromCart;
  const onClearCart = props.onClearCart || cart.clearCart;
  const onExploreNotes =
    props.onExploreNotes ||
    (() => {
      window.location.href = '/notes';
    });

  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  if (!isOpen) return null;

  const totalAmount = items.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = () => {
    setIsPaymentOpen(true);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Drawer */}
      <aside className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#F7F3EB] shadow-2xl border-l border-[#E8E0D2] flex flex-col justify-between animate-in slide-in-from-right duration-200">
        {/* Drawer Header */}
        <div className="p-5 border-b border-[#E8E0D2] bg-white/70 backdrop-blur-xs flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif-heading text-lg text-[#2D1C12] leading-tight">
                Your Cart
              </h3>
              <span className="text-[11px] text-[#7D6456]">
                {items.length} {items.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-[#E8E0D2] hover:bg-white text-[#7D6456] hover:text-[#2D1C12] flex items-center justify-center transition cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#EFE8DC] text-[#7D6456] mx-auto flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 stroke-[1.5]" />
              </div>
              <p className="font-bold text-sm text-[#2D1C12]">Your cart is empty</p>
              <p className="text-xs text-[#7D6456] max-w-xs mx-auto">
                Add revision notes or chapter question banks to get started.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onExploreNotes();
                }}
                className="mt-2 px-4 py-2 bg-[#2D1C12] hover:bg-[#C8521A] text-white text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Browse Notes
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between text-[11px] text-[#7D6456] px-1">
                <span>Items</span>
                <button
                  onClick={onClearCart}
                  className="hover:text-red-600 transition cursor-pointer font-medium"
                >
                  Clear all
                </button>
              </div>

              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-2xl p-3.5 border border-[#E8E0D2] shadow-2xs flex items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold bg-[#F7F3EB] px-2 py-0.5 rounded-full text-[#5A3F31] border border-[#E8E0D2]">
                        {item.board} · Class {item.classLevel}
                      </span>
                      <span className="text-[10px] text-[#7D6456]">
                        {item.pages} pgs
                      </span>
                    </div>
                    <h4 className="text-xs font-bold text-[#2D1C12] truncate">
                      {item.title}
                    </h4>
                    <span className="text-xs font-extrabold text-[#C8521A] block mt-0.5">
                      ₹{item.price}
                    </span>
                  </div>

                  <button
                    onClick={() => onRemoveItem(item.id)}
                    className="p-2 text-[#8D7364] hover:text-[#C8521A] rounded-lg hover:bg-[#FCEFDF] transition cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className="p-5 border-t border-[#E8E0D2] bg-white/80 backdrop-blur-xs space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-xs text-[#7D6456] block">Total Amount</span>
                <span className="text-[11px] text-[#1F6E4A] font-bold flex items-center gap-1">
                  <Download className="w-3 h-3" /> Instant PDF download
                </span>
              </div>
              <div className="text-right">
                <span className="text-2xl font-black text-[#2D1C12]">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Pay ₹{totalAmount} via QR</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>

      {/* Payment QR Modal for Cart Checkout */}
      {isPaymentOpen && (
        <PaymentModal
          isOpen={true}
          onClose={() => {
            setIsPaymentOpen(false);
          }}
          onSuccess={() => {
            onClearCart();
          }}
          title="Checkout Notes"
          subtitle={`${items.length} ${items.length === 1 ? 'item' : 'items'} • ₹${totalAmount}`}
          amount={totalAmount}
          itemType="notes"
          details={{
            noteTitle: items.map((i) => i.title).join(', '),
            notePages: items.reduce((s, i) => s + i.pages, 0),
          }}
        />
      )}
    </>
  );
}
