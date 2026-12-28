'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import AppShell from '@/components/AppShell';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenFromUrl = params.get('token');
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl);
      setStep('reset');
    }
  }, []);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await fetch('/api/customer/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) setErr(data.error);
    else {
      setMsg(data.message);
      if (data.demoResetToken) setResetToken(data.demoResetToken);
      setStep('reset');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    const res = await fetch('/api/customer/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ resetToken, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) setErr(data.error);
    else {
      setMsg(data.message);
      setStep('done');
    }
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white p-8 rounded-3xl border border-bakery-200 shadow-xl space-y-5">
          <h1 className="text-2xl font-black font-serif text-charcoal text-center">Reset Password</h1>
          {err && <p className="text-xs text-red-600 font-semibold">{err}</p>}
          {msg && <p className="text-xs text-emerald-700 font-semibold">{msg}</p>}

          {step === 'request' && (
            <form onSubmit={handleRequest} className="space-y-4">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your registered email"
                className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
              />
              <button type="submit" className="w-full bg-chocolate text-cream py-3 rounded-2xl text-xs font-bold">
                Send Reset Token
              </button>
            </form>
          )}

          {step === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Reset Token"
                className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
              />
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Password (min 6 chars)"
                className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
              />
              <button type="submit" className="w-full bg-chocolate text-cream py-3 rounded-2xl text-xs font-bold">
                Update Password
              </button>
            </form>
          )}

          {step === 'done' && (
            <div className="text-center">
              <Link href="/login" className="inline-block bg-chocolate text-cream px-6 py-2.5 rounded-full text-xs font-bold">
                Proceed to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
