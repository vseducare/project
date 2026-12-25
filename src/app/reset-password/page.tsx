'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { Lock, CheckCircle2, ArrowRight } from 'lucide-react';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) {
      setError(err.message || 'Could not update password. Please request a new reset link.');
    } else {
      setDone(true);
    }
  };

  return (
    <main className="min-h-screen flex flex-col bg-[#F7F3EB]">
      <Navbar />
      <section className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8E0D2] shadow-lg max-w-md w-full space-y-5">
          <div className="text-center space-y-1">
            <div className="w-12 h-12 rounded-2xl bg-[#FCEFDF] text-[#C8521A] flex items-center justify-center mx-auto mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#1E293B]">Set New Password</h1>
            <p className="text-xs text-[#7D6456]">
              Create a new password for your VS Educare account.
            </p>
          </div>

          {done ? (
            <div className="text-center space-y-4 py-2">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4" />
                <span>Password updated successfully!</span>
              </div>
              <a
                href="/student-portal"
                className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2"
              >
                <span>Go to Student Portal</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimum 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#5A3F31] mb-1">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full bg-[#FAF7F2] border border-[#E8E0D2] rounded-xl px-4 py-3 text-sm font-semibold text-[#2D1C12] focus:outline-hidden focus:border-[#C8521A]"
                />
              </div>
              {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-[#C8521A] hover:bg-[#B44613] text-white font-bold text-sm rounded-xl shadow-md transition cursor-pointer"
              >
                {loading ? 'Updating...' : 'Save New Password'}
              </button>
            </form>
          )}
        </div>
      </section>
      <Footer />
    </main>
  );
}
