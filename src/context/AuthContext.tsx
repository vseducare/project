'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface UserSession {
  type: 'phone' | 'email' | 'google' | 'userid';
  identifier: string; // email, phone, or student userId
  userId?: string;
  email?: string;
  phone?: string;
  parentPhone?: string;
  parentEmail?: string;
  batchNo?: string;
  invoiceNumber?: string;
  name: string;
  role: 'student' | 'parent' | 'admin';
  studentName: string;
  studentClass: number;
  studentBoard: string;
  enrolledSubjects?: string[];
  profileCompleted?: boolean;
  avatarUrl?: string;
}

export interface AuthActionResult {
  ok: boolean;
  user?: UserSession;
  needsProfileCompletion?: boolean;
  isFirstLogin?: boolean;
  error?: string;
}

interface AuthContextType {
  user: UserSession | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  loginWithPhone: (phone: string, otp: string, role?: 'student' | 'parent') => Promise<boolean>;
  loginWithEmail: (
    email: string,
    otp: string,
    role?: 'student' | 'parent'
  ) => Promise<AuthActionResult>;
  loginWithGoogle: (role?: 'student' | 'parent') => Promise<boolean>;
  loginWithUserId: (
    userIdOrPhone: string,
    role?: 'student' | 'parent'
  ) => Promise<AuthActionResult>;
  completeProfile: (payload: {
    name: string;
    studentPhone: string;
    parentPhone: string;
    parentEmail?: string;
    studentClass?: number;
    studentBoard?: string;
  }) => Promise<AuthActionResult>;
  refreshSession: () => Promise<UserSession | null>;
  logout: () => void;
  openLoginModal: (preferredRole?: any, redirectNext?: string) => void;
  closeLoginModal: () => void;
  isLoginModalOpen: boolean;
  loginModalRole: 'student' | 'parent';
  pendingRedirectUrl: string | null;
}

const safeFallbackAuth: AuthContextType = {
  user: null,
  isAuthenticated: false,
  isAuthLoading: false,
  loginWithPhone: async () => false,
  loginWithEmail: async () => ({ ok: false }),
  loginWithGoogle: async () => false,
  loginWithUserId: async () => ({ ok: false }),
  completeProfile: async () => ({ ok: false }),
  refreshSession: async () => null,
  logout: () => {},
  openLoginModal: () => {},
  closeLoginModal: () => {},
  isLoginModalOpen: false,
  loginModalRole: 'student',
  pendingRedirectUrl: null,
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginModalRole, setLoginModalRole] = useState<'student' | 'parent'>('student');
  const [pendingRedirectUrl, setPendingRedirectUrl] = useState<string | null>(null);

  const refreshSession = async (): Promise<UserSession | null> => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { authenticated?: boolean; user?: UserSession | null };
        if (data.authenticated && data.user) {
          setUser(data.user);
          try {
            localStorage.setItem('vseducare_user_session', JSON.stringify(data.user));
          } catch {}
          return data.user;
        }
        setUser(null);
        try {
          localStorage.removeItem('vseducare_user_session');
        } catch {}
      }
    } catch {
      // Ignore network hiccup
    }
    return null;
  };

  // Validate session with server HTTP-only cookie as source of truth
  useEffect(() => {
    let active = true;
    async function loadSession() {
      const serverUser = await refreshSession();
      if (active && !serverUser) {
        setUser(null);
      }
      if (active) setIsAuthLoading(false);
    }
    loadSession();
    return () => {
      active = false;
    };
  }, []);

  const openLoginModal = (preferredRole?: any, redirectNext?: string) => {
    if (preferredRole === 'student' || preferredRole === 'parent') {
      setLoginModalRole(preferredRole);
    } else {
      setLoginModalRole('student');
    }
    setPendingRedirectUrl(typeof redirectNext === 'string' ? redirectNext : null);
    setIsLoginModalOpen(true);
  };

  const closeLoginModal = () => {
    setIsLoginModalOpen(false);
  };

  const verifyWithBackend = async (payload: {
    type: 'phone' | 'email' | 'google' | 'userid';
    identifier: string;
    otp?: string;
    role: 'student' | 'parent';
  }): Promise<AuthActionResult> => {
    try {
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        authenticated?: boolean;
        user?: UserSession;
        needsProfileCompletion?: boolean;
        isFirstLogin?: boolean;
        error?: string;
      };
      if (!res.ok || !data.authenticated || !data.user) {
        return { ok: false, error: data.error || 'Verification failed.' };
      }

      setUser(data.user);
      try {
        localStorage.setItem('vseducare_user_session', JSON.stringify(data.user));
      } catch {}
      if (!data.needsProfileCompletion) {
        setIsLoginModalOpen(false);
      }
      return {
        ok: true,
        user: data.user,
        needsProfileCompletion: data.needsProfileCompletion,
        isFirstLogin: data.isFirstLogin,
      };
    } catch {
      return { ok: false, error: 'Network error while signing in.' };
    }
  };

  const loginWithGoogle = async (role: 'student' | 'parent' = 'student'): Promise<boolean> => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo:
              typeof window !== 'undefined'
                ? `${window.location.origin}/${role === 'student' ? 'student-portal' : 'parent-portal'}`
                : undefined,
          },
        });
      } catch (err) {
        console.warn('Supabase OAuth notice:', err);
      }
    }

    const res = await verifyWithBackend({
      type: 'google',
      identifier: role === 'student' ? 'aarav.sharma@gmail.com' : 'anita.sharma@gmail.com',
      role,
    });
    return res.ok;
  };

  const loginWithPhone = async (
    phone: string,
    otp: string,
    role: 'student' | 'parent' = 'parent'
  ): Promise<boolean> => {
    if (!otp || otp.length < 4) return false;
    const res = await verifyWithBackend({
      type: 'phone',
      identifier: phone,
      otp,
      role,
    });
    return res.ok;
  };

  const loginWithEmail = async (
    email: string,
    otp: string,
    role: 'student' | 'parent' = 'student'
  ): Promise<AuthActionResult> => {
    if (!otp || otp.length < 4) {
      return { ok: false, error: 'Please enter the 4-digit OTP code.' };
    }
    return verifyWithBackend({
      type: 'email',
      identifier: email,
      otp,
      role,
    });
  };

  const loginWithUserId = async (
    userIdOrPhone: string,
    role: 'student' | 'parent' = 'student'
  ): Promise<AuthActionResult> => {
    if (!userIdOrPhone.trim()) {
      return { ok: false, error: 'Please enter your Student User ID or registered mobile number.' };
    }
    return verifyWithBackend({
      type: 'userid',
      identifier: userIdOrPhone.trim(),
      role,
    });
  };

  const completeProfile = async (payload: {
    name: string;
    studentPhone: string;
    parentPhone: string;
    parentEmail?: string;
    studentClass?: number;
    studentBoard?: string;
  }): Promise<AuthActionResult> => {
    try {
      const res = await fetch('/api/student/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; user?: UserSession; error?: string };
      if (!res.ok || !data.ok || !data.user) {
        return { ok: false, error: data.error || 'Could not save profile.' };
      }
      setUser(data.user);
      try {
        localStorage.setItem('vseducare_user_session', JSON.stringify(data.user));
      } catch {}
      setIsLoginModalOpen(false);
      return { ok: true, user: data.user, needsProfileCompletion: false };
    } catch {
      return { ok: false, error: 'Network error while saving profile.' };
    }
  };

  const logout = () => {
    setUser(null);
    setPendingRedirectUrl(null);
    try {
      localStorage.removeItem('vseducare_user_session');
    } catch {}
    fetch('/api/auth/session', { method: 'DELETE' }).catch(() => {});
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAuthLoading,
        loginWithPhone,
        loginWithEmail,
        loginWithGoogle,
        loginWithUserId,
        completeProfile,
        refreshSession,
        logout,
        openLoginModal,
        closeLoginModal,
        isLoginModalOpen,
        loginModalRole,
        pendingRedirectUrl,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    return safeFallbackAuth;
  }
  return context;
}
