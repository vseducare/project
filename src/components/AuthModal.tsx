'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  X,
  Phone,
  Mail,
  ShieldCheck,
  ArrowRight,
  RefreshCw,
  GraduationCap,
  Users,
  KeyRound,
  UserPlus,
} from 'lucide-react';

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  defaultTab?: 'email' | 'phone';
  onSuccess?: () => void;
}

export default function AuthModal({
  isOpen,
  onClose,
  defaultTab = 'email',
  onSuccess,
}: AuthModalProps) {
  const {
    isLoginModalOpen,
    closeLoginModal,
    loginWithPhone,
    loginWithEmail,
    loginWithGoogle,
    loginWithUserId,
    completeProfile,
    loginModalRole,
    pendingRedirectUrl,
  } = useAuth();

  const showModal = isOpen !== undefined ? isOpen : isLoginModalOpen;
  const handleClose = onClose || closeLoginModal;

  const [role, setRole] = useState<'student' | 'parent'>(loginModalRole || 'student');
  const [authMethod, setAuthMethod] = useState<'email' | 'userid' | 'phone'>(
    defaultTab === 'phone' ? 'phone' : 'email'
  );
  const [studentUserId, setStudentUserId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState(['', '', '', '']);
  const [timer, setTimer] = useState(30);
  const [errorMsg, setErrorMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // First-login profile completion
  const [needsProfile, setNeedsProfile] = useState(false);
  const [profileName, setProfileName] = useState('');
  const [profileStudentPhone, setProfileStudentPhone] = useState('');
  const [profileParentPhone, setProfileParentPhone] = useState('');

  useEffect(() => {
    if (loginModalRole) {
      setRole(loginModalRole);
    }
  }, [loginModalRole]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (otpSent && timer > 0) {
      interval = setInterval(() => setTimer((t) => t - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, timer]);

  if (!showModal) return null;

  const finishAuthRedirect = (targetRole: 'student' | 'parent' | 'admin' = role) => {
    if (onSuccess) onSuccess();
    handleClose();
    if (pendingRedirectUrl) {
      window.location.href = pendingRedirectUrl;
      return;
    }
    window.location.href = targetRole === 'student' ? '/student-portal' : '/parent-portal';
  };

  const handleGoogleLogin = async () => {
    setIsVerifying(true);
    const success = await loginWithGoogle(role);
    setIsVerifying(false);
    if (success) {
      finishAuthRedirect(role);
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
        finishAuthRedirect(res.user?.role || role);
      }
    } else {
      setErrorMsg(res.error || 'User ID or mobile number not found.');
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (authMethod === 'phone') {
      const cleanPhone = phoneNumber.replace(/\D/g, '');
      if (cleanPhone.length < 10) {
        setErrorMsg('Please enter a valid 10-digit mobile number.');
        return;
      }
    } else {
      if (!emailAddress.includes('@') || !emailAddress.includes('.')) {
        setErrorMsg('Please enter a valid Gmail / email address.');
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
        setErrorMsg(data.error || 'Could not send OTP.');
        return;
      }
    } catch {
      // Proceed smoothly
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
      const nextInput = document.getElementById(`modal-otp-${index + 1}`);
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
      setErrorMsg('Please enter the complete 4-digit verification code.');
      return;
    }

    setIsVerifying(true);
    if (authMethod === 'phone') {
      const ok = await loginWithPhone(phoneNumber, fullOtp, role);
      setIsVerifying(false);
      if (ok) finishAuthRedirect(role);
      else setErrorMsg('Invalid verification code. Please try again.');
      return;
    }

    const res = await loginWithEmail(emailAddress, fullOtp, role);
    setIsVerifying(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Invalid verification code. Please try again.');
      return;
    }
    if (res.needsProfileCompletion) {
      setNeedsProfile(true);
    } else {
      finishAuthRedirect(res.user?.role || role);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsVerifying(true);
    const res = await completeProfile({
      name: profileName,
      studentPhone: profileStudentPhone,
      parentPhone: profileParentPhone,
    });
    setIsVerifying(false);
    if (!res.ok) {
      setErrorMsg(res.error || 'Failed to save student details.');
      return;
    }
    setNeedsProfile(false);
    finishAuthRedirect('student');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#E8E0D2] overflow-hidden">
        <div className="bg-[#FAF7F2] p-6 pb-4 border-b border-[#E8E0D2] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#C8521A] text-white flex items-center justify-center shadow-xs">
              {needsProfile ? <UserPlus className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-xl font-serif-heading text-[#2D1C12] leading-tight">
                {needsProfile
                  ? 'Complete Profile'
                  : role === 'student'
                  ? 'Email OTP Sign In'
                  : 'Parent Access'}
              </h3>
              <p className="text-xs text-[#7D6456]">
                {needsProfile
                  ? 'Required before checkout or booking'
                  : 'Passwordless OTP verification'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full bg-[#EFE8DC] hover:bg-[#E8E0D2] text-[#5A3F31] flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {needsProfile ? (
          <form onSubmit={handleCompleteProfile} className="p-6 space-y-4">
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
                className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                Student Email *
              </label>
              <input
                type="email"
                required
                placeholder="student@example.com"
                value={profileStudentPhone}
                onChange={(e) => setProfileStudentPhone(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                Parent Email *
              </label>
              <input
                type="email"
                required
                placeholder="parent@example.com"
                value={profileParentPhone}
                onChange={(e) => setProfileParentPhone(e.target.value)}
                className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Class *
                </label>
                <select
                  required
                  defaultValue="10"
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                >
                  {[6, 7, 8, 9, 10, 11, 12].map((c) => (
                    <option key={c} value={c}>
                      Class {c}th
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  School Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DPS"
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                />
              </div>
            </div>

            {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

            <button
              type="submit"
              disabled={isVerifying}
              className="w-full py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{isVerifying ? 'Saving...' : 'Save & Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <>
            <div className="p-6 pb-0">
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
                  <span>Student Portal</span>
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
                  <span>Parent Portal</span>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex border-b border-[#E8E0D2]">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMethod('email');
                    setOtpSent(false);
                    setErrorMsg('');
                  }}
                  className={`flex-1 pb-2 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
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
                  className={`flex-1 pb-2 text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                    authMethod === 'userid'
                      ? 'border-b-2 border-[#C8521A] text-[#C8521A]'
                      : 'text-[#7D6456] hover:text-[#2D1C12]'
                  }`}
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>User ID</span>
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
                      className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                    />
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#7D6456]">
                      <span>Try demo ID:</span>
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
                    className="w-full py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>{isVerifying ? 'Signing in...' : 'Sign In'}</span>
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
                        <span className="px-3 py-2.5 bg-[#EFE8DC] text-xs font-bold text-[#5A3F31] flex items-center border-r border-[#E8E0D2]">
                          +91
                        </span>
                        <input
                          type="tel"
                          required
                          maxLength={10}
                          placeholder="98765 43210"
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                          className="flex-1 px-3 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] bg-transparent focus:outline-hidden"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-[#5A3F31] mb-1.5">
                        Student / Parent Email (No Password)
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="student@gmail.com"
                        value={emailAddress}
                        onChange={(e) => setEmailAddress(e.target.value)}
                        className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                      />
                    </div>
                  )}

                  {errorMsg && <p className="text-xs text-red-600 font-medium">{errorMsg}</p>}

                  <button
                    type="submit"
                    className="w-full py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Send Login OTP</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="text-center space-y-1">
                    <span className="text-xs text-[#7D6456]">
                      Enter 4-digit code sent to{' '}
                      <strong className="text-[#2D1C12]">
                        {authMethod === 'phone' ? `+91 ${phoneNumber}` : emailAddress}
                      </strong>
                    </span>
                  </div>

                  <div className="flex justify-center gap-3">
                    {[0, 1, 2, 3].map((idx) => (
                      <input
                        key={idx}
                        id={`modal-otp-${idx}`}
                        type="text"
                        maxLength={1}
                        value={otpValue[idx]}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        className="w-12 h-12 text-center text-lg font-black bg-[#FAF7F2] border-2 border-[#E8E0D2] focus:border-[#C8521A] rounded-xl text-[#2D1C12] focus:outline-hidden shadow-2xs"
                      />
                    ))}
                  </div>

                  {errorMsg && (
                    <p className="text-xs text-red-600 font-medium text-center">{errorMsg}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isVerifying}
                    className="w-full py-3 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-xs sm:text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isVerifying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify OTP</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <div className="flex items-center justify-between text-xs text-[#7D6456] pt-1">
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

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={isVerifying}
                className="w-full py-3 px-4 bg-white hover:bg-[#FAF7F2] border border-[#E4D7C4] rounded-full font-bold text-xs sm:text-sm text-[#2D1C12] transition flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <span>Continue with Google</span>
              </button>
              <p className="text-[11px] font-semibold text-[#7D6456] text-center pt-1">
                ✓ Secure &amp; Trusted
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
