'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';
import { Eye, EyeOff, MailCheck, CheckCircle2, KeyRound } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [hasUrlToken, setHasUrlToken] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [step, setStep] = useState<'request' | 'email_sent' | 'reset' | 'done'>('request');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenFromUrl = params.get('token');
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl);
      setHasUrlToken(true);
      setStep('reset');
    }
  }, []);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    setLoading(true);
    try {
      const res = await fetch('/api/customer/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || 'Could not send reset email.');
      } else if (data.demoResetToken) {
        setResetToken(data.demoResetToken);
        setMsg(data.message);
        setStep('reset');
      } else {
        setMsg(data.message);
        setStep('email_sent');
      }
    } catch {
      setErr('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (newPassword.length < 6) {
      setErr('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErr('Both passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/customer/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || 'Invalid or expired reset link.');
      } else {
        setMsg(data.message || 'Password updated successfully!');
        setStep('done');
      }
    } catch {
      setErr('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="min-h-[calc(100vh-160px)] bg-[#F7F7F7] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white p-8 rounded-3xl border border-neutral-200 shadow-sm space-y-5">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white flex items-center justify-center mx-auto">
              {step === 'email_sent' ? (
                <MailCheck className="w-5 h-5" />
              ) : step === 'done' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <KeyRound className="w-5 h-5" />
              )}
            </div>
            <h1 className="text-2xl font-bold font-serif text-[#111111]">
              {step === 'reset'
                ? 'Create New Password'
                : step === 'done'
                ? 'Password Updated!'
                : 'Reset Password'}
            </h1>
            <p className="text-xs text-neutral-500">
              {step === 'request' &&
                'Enter your registered email to receive a password reset link.'}
              {step === 'email_sent' &&
                `Check ${email} (including Spam) and click the Reset Password link.`}
              {step === 'reset' &&
                'Choose a strong new password for your Anvika Bakers account.'}
              {step === 'done' &&
                'You can now sign in with your new password.'}
            </p>
          </div>

          {err && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {err}
            </div>
          )}

          {msg && step !== 'done' && step !== 'email_sent' && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
              {msg}
            </div>
          )}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full px-4 py-3 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#111111] hover:bg-black text-white py-3 rounded-full text-sm font-bold transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Sending Link...' : 'Send Reset Link'}
              </button>
              <div className="text-center">
                <Link href="/login" className="text-xs font-semibold text-neutral-600 hover:text-[#111111] underline">
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}

          {step === 'email_sent' && (
            <div className="space-y-4 text-center">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 leading-relaxed">
                {msg}
              </div>
              <button
                type="button"
                onClick={() => setStep('reset')}
                className="text-xs font-semibold text-neutral-600 hover:text-[#111111] underline cursor-pointer"
              >
                Have a reset token? Enter it manually
              </button>
            </div>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              {!hasUrlToken && (
                <input
                  type="text"
                  required
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  placeholder="Paste Reset Token from email"
                  className="w-full px-4 py-3 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]"
                />
              )}

              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New Password (min 6 chars)"
                  className="w-full px-4 py-3 pr-11 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#111111]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <input
                type={showPass ? 'text' : 'password'}
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full px-4 py-3 rounded-xl border border-neutral-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#111111]"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#111111] hover:bg-black text-white py-3 rounded-full text-sm font-bold transition disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Updating Password...' : 'Save New Password'}
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center pt-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center w-full bg-[#111111] hover:bg-black text-white py-3 rounded-full text-sm font-bold transition"
              >
                Sign In with New Password →
              </Link>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
