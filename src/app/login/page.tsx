'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useAuth } from '@/context/AuthContext';
import { NoteItem } from '@/types';
import {
  ShieldCheck,
  Phone,
  Mail,
  ArrowRight,
  RefreshCw,
  CheckCircle2,
  GraduationCap,
  Users,
  KeyRound,
  UserPlus,
} from 'lucide-react';

function getSafeNextUrl(rawNext: string | null): string | null {
  if (!rawNext) return null;
  const trimmed = rawNext.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  return trimmed;
}

function getActionBannerText(nextUrl: string | null): string | null {
  if (!nextUrl) return null;
  if (nextUrl.startsWith('/checkout')) {
    return 'Sign in with Email OTP to continue to Course Checkout.';
  }
  if (nextUrl.startsWith('/book-class')) {
    return 'Sign in with Email OTP to book your live class slot.';
  }
  if (nextUrl.includes('doubt')) {
    return 'Sign in with Email OTP to ask a doubt and get Sir’s solution.';
  }
  return 'Sign in to continue to your requested page.';
}

function LoginContent() {
  const searchParams = useSearchParams();
  const nextUrl = getSafeNextUrl(searchParams.get('next'));
  const actionBanner = getActionBannerText(nextUrl);

  const {
    user,
    isAuthenticated,
    isAuthLoading,
    loginWithPhone,
    loginWithEmail,
    loginWithGoogle,
    loginWithUserId,
    completeProfile,
    logout,
  } = useAuth();

  const [role, setRole] = useState<'student' | 'parent'>('student');
  const [authMethod, setAuthMethod] = useState<'email' | 'userid' | 'phone'>('email');
  const [studentUserId, setStudentUserId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // First-login profile completion state
  const [needsProfile, setNeedsProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileStudentPhone, setProfileStudentPhone] = useState('');
  const [profileParentPhone, setProfileParentPhone] = useState('');
  const [profileParentEmail, setProfileParentEmail] = useState('');
  const [profileClass, setProfileClass] = useState(10);
  const [profileBoard, setProfileBoard] = useState('CBSE');

  const [cartItems, setCartItems] = useState<NoteItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpSent && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, timer]);

  // If already logged in with complete profile and ?next= exists, redirect right away
  useEffect(() => {
    if (isAuthLoading || !isAuthenticated || !user) return;
    if (user.profileCompleted === false) {
      setNeedsProfile(true);
      setProfileName(user.studentName || user.name || '');
      setProfileStudentPhone(user.phone || '');
      setProfileParentPhone(user.parentPhone || '');
      return;
    }
    if (nextUrl) {
      window.location.href = nextUrl;
    }
  }, [isAuthLoading, isAuthenticated, user, nextUrl]);

  const navigateAfterAuth = (targetRole: 'student' | 'parent' | 'admin' = role) => {
    if (nextUrl) {
      window.location.href = nextUrl;
      return;
    }
    window.location.href = targetRole === 'student' ? '/student-portal' : '/parent-portal';
  };

  const handleGoogleLogin = async () => {
    setIsVerifying(true);
    const success = await loginWithGoogle(role);
    setIsVerifying(false);
    if (success) {
      navigateAfterAuth(role);
    }
  };

  const handleUserIdLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsVerifying(true);
    const res = await loginWithUserId(studentUserId, role);
    setIsVerifying(false);
    if (res.ok) {
      if (res.needsProfileCompletion) {
        setNeedsProfile(true);
      } else {
        navigateAfterAuth(res.user?.role || role);
      }
    } else {
      setErrorMsg(res.error || 'User ID or mobile number not found.');
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (authMethod === 'phone') {
      const clean = phoneNumber.replace(/\D/g, '');
      if (clean.length < 10) {
        setErrorMsg('Please enter a valid 10-digit mobile number.');
        return;
      }
    } else {
      if (!emailAddress.includes('@') || !emailAddress.includes('.')) {
        setErrorMsg('Please enter a valid email address.');
        return;
      }
    }

    try {
      const res = await fetch('/api/auth/otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: authMethod === 'phone' ? 'phone' : 'email',
          identifier: authMethod === 'phone' ? phoneNumber : emailAddress,
        }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setErrorMsg(data.error || 'Could not send verification code.');
        return;
      }
    } catch {
      // Fallback gracefully
    }

    setOtpSent(true);
    setTimer(30);
    setOtpValue(['', '', '', '']);
  };

  const handleOtpChange = (index: number, val: string) => {
    if (val.length > 1) val = val.slice(-1);
    const newOtp = [...otpValue];
    newOtp[index] = val;
    setOtpValue(newOtp);

    if (val && index < 3) {
      const nextInput = document.getElementById(`login-otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleUseDemoOtp = () => {
    setOtpValue(['2', '0', '2', '6']);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const fullOtp = otpValue.join('');

    if (fullOtp.length < 4) {
      setErrorMsg('Please enter the full 4-digit OTP.');
      return;
    }

    setIsVerifying(true);
    if (authMethod === 'phone') {
      const ok = await loginWithPhone(phoneNumber, fullOtp, role);
      setIsVerifying(false);
      if (ok) {
        navigateAfterAuth(role);
      } else {
        setErrorMsg('Invalid OTP code. Use demo code 2026.');
      }
      return;
    }

    const res = await loginWithEmail(emailAddress, fullOtp, role);
    setIsVerifying(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid OTP code. Use demo code 2026.');
      return;
    }

    if (res.needsProfileCompletion) {
      setNeedsProfile(true);
      setProfileName('');
      setProfileStudentPhone('');
      setProfileParentPhone('');
    } else {
      navigateAfterAuth(res.user?.role || role);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsVerifying(true);
    const res = await completeProfile({
      name: profileName,
      studentPhone: profileStudentPhone,
      parentPhone: profileParentPhone,
      parentEmail: profileParentEmail || undefined,
      studentClass: profileClass,
      studentBoard: profileBoard,
    });
    setIsVerifying(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Could not save details.');
      return;
    }
    setNeedsProfile(false);
    navigateAfterAuth('student');
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar
        onNavigate={(id) => {
          window.location.href = `/${id === 'hero' ? '' : id}`;
        }}
        onSelectBatchQuick={() => {
          window.location.href = '/courses';
        }}
        cartCount={cartItems.length}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <section className="flex-1 py-12 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full flex items-center justify-center">
        <div className="w-full max-w-md">
          {needsProfile ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xl shadow-[#2D1C12]/5 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FCEFDF] text-[#C8521A] border border-[#F2DECD] flex items-center justify-center mx-auto">
                  <UserPlus className="w-6 h-6" />
                </div>
                <span className="inline-block text-[10px] font-black uppercase tracking-wider text-[#C8521A] bg-[#FCEFDF] px-3 py-1 rounded-full">
                  First Login Setup
                </span>
                <h1 className="text-2xl font-serif-heading text-[#2D1C12]">
                  Complete Student Profile
                </h1>
                <p className="text-xs text-[#7D6456]">
                  Required before course checkout or booking. We keep parents updated with class confirmations and attendance.
                </p>
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Riya Verma"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Student WhatsApp / Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit student mobile"
                    value={profileStudentPhone}
                    onChange={(e) => setProfileStudentPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Parent / Guardian Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    placeholder="10-digit parent mobile"
                    value={profileParentPhone}
                    onChange={(e) => setProfileParentPhone(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                    Parent Email (for class confirmation emails)
                  </label>
                  <input
                    type="email"
                    placeholder="parent@gmail.com (optional)"
                    value={profileParentEmail}
                    onChange={(e) => setProfileParentEmail(e.target.value)}
                    className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1">Class</label>
                    <select
                      value={profileClass}
                      onChange={(e) => setProfileClass(Number(e.target.value))}
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3 py-2.5 text-xs font-bold text-[#2D1C12]"
                    >
                      {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                        <option key={c} value={c}>
                          Class {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1">Board</label>
                    <select
                      value={profileBoard}
                      onChange={(e) => setProfileBoard(e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3 py-2.5 text-xs font-bold text-[#2D1C12]"
                    >
                      <option value="CBSE">CBSE</option>
                      <option value="ICSE">ICSE</option>
                      <option value="International">International</option>
                    </select>
                  </div>
                </div>

                {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {isVerifying
                      ? 'Saving Profile...'
                      : nextUrl
                      ? 'Save & Continue'
                      : 'Save & Open Student Portal'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : isAuthenticated ? (
            <div className="bg-white rounded-3xl p-8 border border-[#E8E0D2] shadow-xl shadow-[#2D1C12]/5 text-center space-y-5">
              <div className="w-16 h-16 rounded-3xl bg-[#EAF4EE] text-[#1F6E4A] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-wider text-[#18573B] bg-[#EAF4EE] border border-[#C6E0D1] px-3 py-1 rounded-full">
                  Authenticated
                </span>
                <h2 className="text-2xl font-serif-heading text-[#2D1C12] mt-3">
                  Welcome back, {user?.studentName || user?.name}
                </h2>
                <p className="text-xs text-[#7D6456] mt-1">
                  Signed in as <strong>{user?.role}</strong> ({user?.identifier})
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={nextUrl || (user?.role === 'student' ? '/student-portal' : '/parent-portal')}
                  className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {nextUrl
                      ? 'Continue to Your Action'
                      : `Go to ${user?.role === 'student' ? 'Student Portal' : 'Parent Dashboard'}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  onClick={logout}
                  className="w-full py-2.5 bg-[#EFE8DC] hover:bg-[#EAE0D0] border border-[#E4D7C4] text-[#5A3F31] font-bold text-xs rounded-xl transition cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-xl shadow-[#2D1C12]/5 space-y-5">
              {actionBanner && (
                <div className="p-3 rounded-2xl bg-[#FCEFDF] border border-[#F2DECD] text-[#7A3614] text-xs font-bold text-center">
                  {actionBanner}
                </div>
              )}

              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#C8521A] text-white flex items-center justify-center mx-auto shadow-md">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h1 className="text-2xl sm:text-3xl font-serif-heading text-[#2D1C12]">
                  Passwordless OTP Sign In
                </h1>
                <p className="text-xs text-[#7D6456]">
                  Sign in with Email + OTP (no password needed) to buy courses, book live slots &amp; ask doubts.
                </p>
              </div>

              {/* Role Toggle */}
              <div className="grid grid-cols-2 p-1 bg-[#EFE8DC] rounded-2xl border border-[#E4D7C4]">
                <button
                  type="button"
                  onClick={() => {
                    setRole('student');
                    setOtpSent(false);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'student'
                      ? 'bg-white text-[#2D1C12] shadow-xs'
                      : 'text-[#7D6456] hover:text-[#2D1C12]'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 text-[#C8521A]" />
                  <span>Student</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setRole('parent');
                    setOtpSent(false);
                  }}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    role === 'parent'
                      ? 'bg-white text-[#2D1C12] shadow-xs'
                      : 'text-[#7D6456] hover:text-[#2D1C12]'
                  }`}
                >
                  <Users className="w-4 h-4 text-[#C8521A]" />
                  <span>Parent</span>
                </button>
              </div>

              {/* Method Switcher (Email OTP Primary!) */}
              <div className="flex border-b border-[#E8E0D2]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('email');
                    setOtpSent(false);
                    setErrorMsg('');
                  }}
                  className={`flex-1 pb-2.5 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    authMethod === 'email'
                      ? 'border-b-2 border-[#C8521A] text-[#C8521A]'
                      : 'text-[#7D6456] hover:text-[#2D1C12]'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Email OTP</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('userid');
                    setOtpSent(false);
                    setErrorMsg('');
                  }}
                  className={`flex-1 pb-2.5 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    authMethod === 'userid'
                      ? 'border-b-2 border-[#C8521A] text-[#C8521A]'
                      : 'text-[#7D6456] hover:text-[#2D1C12]'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>User ID</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('phone');
                    setOtpSent(false);
                    setErrorMsg('');
                  }}
                  className={`flex-1 pb-2.5 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    authMethod === 'phone'
                      ? 'border-b-2 border-[#C8521A] text-[#C8521A]'
                      : 'text-[#7D6456] hover:text-[#2D1C12]'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Mobile OTP</span>
                </button>
              </div>

              {authMethod === 'userid' ? (
                <form onSubmit={handleUserIdLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                      Student User ID or Registered Mobile Number
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. VSE-1042 or 8285568840"
                      value={studentUserId}
                      onChange={(e) => setStudentUserId(e.target.value)}
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#7D6456]">
                      <span>Quick enrolled access:</span>
                      <button
                        type="button"
                        onClick={() => setStudentUserId('VSE-1042')}
                        className="font-bold text-[#C8521A] hover:underline cursor-pointer"
                      >
                        Fill VSE-1042
                      </button>
                    </div>
                  </div>

                  {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>
                      {isVerifying
                        ? 'Signing in...'
                        : nextUrl
                        ? 'Sign In & Continue'
                        : `Access ${role === 'student' ? 'Student' : 'Parent'} Portal`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : !otpSent ? (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  {authMethod === 'phone' ? (
                    <div>
                      <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                        10-Digit Mobile Number
                      </label>
                      <div className="flex rounded-xl border border-[#E8E0D2] bg-[#FAF7F2] overflow-hidden focus-within:border-[#C8521A]">
                        <span className="px-3.5 py-3 bg-[#EFE8DC] text-xs font-bold text-[#5A3F31] flex items-center border-r border-[#E8E0D2]">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="98765 43210"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                          className="flex-1 px-3 py-3 text-xs sm:text-sm font-semibold text-[#2D1C12] bg-transparent focus:outline-hidden"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                        Student / Parent Email (No Password Required)
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="student@gmail.com"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                      />
                    </div>
                  )}

                  {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

                  <button
                    type="submit"
                    className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Send Login OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-5">
                  <div className="text-center space-y-1">
                    <span className="text-xs text-[#7D6456]">
                      Enter 4-digit OTP sent to{' '}
                      <strong className="text-[#2D1C12]">
                        {authMethod === 'phone' ? `+91 ${phoneNumber}` : emailAddress}
                      </strong>
                    </span>
                  </div>

                  <div className="flex justify-center gap-3">
                    {[0, 1, 2, 3].map((idx) => (
                      <input
                        key={idx}
                        id={`login-otp-${idx}`}
                        type="text"
                        maxLength={1}
                        value={otpValue[idx]}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        className="w-12 h-12 text-center text-lg font-black bg-[#FAF7F2] border-2 border-[#E8E0D2] focus:border-[#C8521A] rounded-xl text-[#2D1C12] focus:outline-hidden shadow-2xs"
                      />
                    ))}
                  </div>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={handleUseDemoOtp}
                      className="text-[11px] font-bold text-[#C8521A] hover:underline bg-[#FCEFDF] px-3 py-1 rounded-full cursor-pointer"
                    >
                      ⚡ Fill Demo OTP (2026)
                    </button>
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-600 font-medium text-center">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>{nextUrl ? 'Verify & Continue' : 'Verify & Sign In'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs text-[#7D6456]">
                    <button
                      type="button"
                      onClick={() => setOtpSent(false)}
                      className="hover:underline cursor-pointer"
                    >
                      Change {authMethod === 'phone' ? 'number' : 'email'}
                    </button>
                    <span>{timer > 0 ? `Resend in ${timer}s` : 'Resend available'}</span>
                  </div>
                </form>
              )}

              <div className="pt-2 border-t border-[#F2ECE1]">
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isVerifying}
                  className="w-full py-2.5 px-4 bg-white hover:bg-[#FAF7F2] border border-[#E4D7C4] rounded-xl font-bold text-xs text-[#5A3F31] transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Or continue quickly with Google Demo</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F7F3EB] flex items-center justify-center">
          <div className="text-sm font-semibold text-[#7D6456]">Loading sign in...</div>
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
