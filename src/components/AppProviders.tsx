'use client';

import React from 'react';
import { AuthProvider } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import AuthModal from './AuthModal';
import WhatsAppEnquiry from './WhatsAppEnquiry';

export default function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider>
        {children}
        <AuthModal />
        <WhatsAppEnquiry />
      </CartProvider>
    </AuthProvider>
  );
}
