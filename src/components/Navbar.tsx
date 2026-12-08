'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, ArrowRight, ShoppingBag, User, MessageCircle } from 'lucide-react';
import { BoardType, ClassLevel, SubjectName } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { SITE_CONFIG, buildWhatsAppUrl } from '@/lib/siteConfig';

interface NavbarProps {
  onNavigate?: (sectionId: string) => void;
  onSelectBatchQuick?: (batchInfo: {
    board: BoardType;
    classLevel: ClassLevel;
    subjects: SubjectName[];
  }) => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

export default function Navbar({
  onSelectBatchQuick,
  cartCount: cartCountProp,
  onOpenCart: onOpenCartProp,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAuthenticated, openLoginModal } = useAuth();
  const cart = useCart();
  const cartCount = cartCountProp !== undefined && cartCountProp > 0 ? cartCountProp : cart.items.length;
  const onOpenCart = () => {
    if (onOpenCartProp && cartCountProp !== undefined && cartCountProp > 0) {
      onOpenCartProp();
    } else {
      cart.openCart();
    }
  };

  const navLinks = [
    { id: 'updates', label: 'Updates', path: '/updates' },
    { id: 'courses', label: 'Courses', path: '/courses' },
    { id: 'why-us', label: 'Why us', path: '/why-us' },
    { id: 'doubt-hub', label: 'Doubt Hub', path: '/doubt-hub' },
    { id: 'student-portal', label: 'Student portal', path: '/student-portal' },
    { id: 'parent-portal', label: 'Parent portal', path: '/parent-portal' },
  ];

  const handleLiveTickerClick = () => {
    if (onSelectBatchQuick) {
      onSelectBatchQuick({
        board: 'CBSE',
        classLevel: 12,
        subjects: ['Maths'],
      });
    } else {
      window.location.href = '/courses?board=CBSE&class=12&subjects=Maths';
    }
  };

  return (
    <header className="sticky top-0 z-50 transition-all shadow-2xs">
      {/* Top Live Announcement Bar */}
      <div
        onClick={handleLiveTickerClick}
        className="bg-[#C8521A] text-white py-1.5 px-4 text-center text-xs font-medium cursor-pointer hover:bg-[#B44613] transition-colors flex items-center justify-center gap-2"
      >
        <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
        <span>
          <strong>Live:</strong> Class 12 Maths batches now open — Click to view batch &amp; reserve
          seat →
        </span>
      </div>

      {/* Main Navbar */}
      <div className="bg-[#F7F3EB]/95 backdrop-blur-md border-b border-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-18">
            {/* Logo */}
            <a
              href="/"
              className="flex items-center gap-3 cursor-pointer group shrink-0"
            >
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#E4D7C4] overflow-hidden flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform shrink-0">
                <img
                  src={SITE_CONFIG.logoImage}
                  alt="VS Educare Logo"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <div className="flex flex-col whitespace-nowrap">
                <span className="text-xl sm:text-2xl font-serif-heading tracking-tight text-[#2D1C12] leading-none">
                  VS Educare
                </span>
                <span className="text-[11px] font-medium text-[#7D6456] tracking-wide mt-1">
                  learn better. grow brighter.
                </span>
              </div>
            </a>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-4 lg:gap-5 xl:gap-6 text-[13.5px] font-semibold text-[#5A3F31] whitespace-nowrap">
              {navLinks.map((link) => {
                const isActive = pathname === link.path;
                return (
                  <Link
                    key={link.id}
                    href={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`transition-colors cursor-pointer py-1 whitespace-nowrap ${
                      isActive ? 'text-[#C8521A] font-bold' : 'hover:text-[#C8521A]'
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
              {/* Direct WhatsApp Enquiry (Refined Forest Sage) */}
              <a
                href={buildWhatsAppUrl('Hi VS Educare! I would like to enquire about admissions.')}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden xl:flex items-center justify-center w-9 h-9 rounded-xl bg-[#EAF4EE] hover:bg-[#1F6E4A] text-[#18573B] hover:text-white border border-[#C6E0D1] hover:border-[#1F6E4A] transition shadow-2xs"
                title="Direct WhatsApp Enquiry"
                aria-label="Direct WhatsApp Enquiry"
              >
                <MessageCircle className="w-4 h-4" />
              </a>

              {/* User Login / Portal status */}
              {isAuthenticated ? (
                <a
                  href={user?.role === 'student' ? '/student-portal' : '/parent-portal'}
                  className="hidden lg:flex items-center gap-1.5 py-2 px-3 rounded-xl bg-[#FCEFDF] border border-[#F2DECD] text-xs font-bold text-[#7A3614] hover:bg-[#F7E2C9] transition whitespace-nowrap"
                  title="View Portal"
                >
                  <span className="w-2 h-2 rounded-full bg-[#1F6E4A]"></span>
                  <span>{user?.name?.split(' ')[0] || 'Portal'}</span>
                </a>
              ) : (
                <button
                  onClick={openLoginModal}
                  className="hidden lg:flex items-center gap-1.5 py-2 px-3 rounded-xl border border-[#E8E0D2] bg-white text-xs font-bold text-[#5A3F31] hover:text-[#C8521A] hover:border-[#C8521A] transition cursor-pointer whitespace-nowrap"
                >
                  <User className="w-3.5 h-3.5 text-[#C8521A]" />
                  <span>Login</span>
                </button>
              )}

              {/* Cart Button */}
              {onOpenCart && (
                <button
                  onClick={onOpenCart}
                  className="relative p-2.5 rounded-xl border border-[#E8E0D2] bg-white hover:bg-[#FCEFDF] hover:border-[#C8521A] text-[#2D1C12] transition flex items-center justify-center cursor-pointer shadow-2xs"
                  aria-label="View Cart"
                  title="Your Cart"
                >
                  <ShoppingBag className="w-4 h-4 text-[#2D1C12]" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#C8521A] text-white font-black text-[10px] rounded-full flex items-center justify-center shadow-xs">
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              <button
                onClick={() => {
                  if (!isAuthenticated) {
                    window.location.href = `/login?next=${encodeURIComponent('/book-class')}`;
                    return;
                  }
                  window.location.href = '/book-class';
                }}
                className="hidden sm:flex px-4 py-2.5 rounded-xl bg-[#2D1C12] hover:bg-[#C8521A] text-white text-[13px] font-bold transition-all shadow-xs hover:shadow-md items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>Book a Class</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-[#2D1C12]"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#E8E0D2] bg-[#FAF7F2] px-4 pt-3 pb-6 space-y-2 animate-in slide-in-from-top-2">
          {navLinks.map((link) => {
            const isActive = pathname === link.path;
            return (
              <Link
                key={link.id}
                href={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block w-full text-left py-2.5 px-3 rounded-lg text-sm font-semibold transition ${
                  isActive
                    ? 'bg-[#FCEFDF] text-[#C8521A] font-bold'
                    : 'text-[#2D1C12] hover:bg-[#FCEFDF]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="pt-3 border-t border-[#E8E0D2] space-y-2">
            {isAuthenticated ? (
              <a
                href={user?.role === 'student' ? '/student-portal' : '/parent-portal'}
                className="w-full py-2.5 px-3 rounded-xl bg-[#FCEFDF] text-[#7A3614] text-xs font-bold flex items-center justify-center gap-2"
              >
                <span>{user?.role === 'student' ? 'Student Portal' : 'Parent Portal'} ({user?.name})</span>
              </a>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  openLoginModal();
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-[#E8E0D2] bg-white text-[#2D1C12] text-xs font-bold flex items-center justify-center gap-2"
              >
                <User className="w-4 h-4 text-[#C8521A]" />
                <span>Login with Phone / Gmail OTP</span>
              </button>
            )}

            {onOpenCart && (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenCart();
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-[#E8E0D2] bg-white text-[#2D1C12] text-xs font-bold flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-[#C8521A]" />
                <span>View Cart ({cartCount})</span>
              </button>
            )}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                if (!isAuthenticated) {
                  window.location.href = `/login?next=${encodeURIComponent('/book-class')}`;
                  return;
                }
                window.location.href = '/book-class';
              }}
              className="w-full py-3 rounded-xl bg-[#C8521A] text-white text-xs font-bold flex items-center justify-center gap-2"
            >
              <span>Book a Class</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
