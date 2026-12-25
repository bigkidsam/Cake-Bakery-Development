'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { useCart } from '@/context/CartContext';
import { AlertCircle, Eye, EyeOff, Sparkles, UserPlus, X } from 'lucide-react';

function BlackCakeLogo() {
  return (
    <svg
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Anvika Bakers Cake Logo"
      className="mx-auto"
    >
      {/* Candle Flame */}
      <path
        d="M32 4C32 4 36.5 9.2 36.5 12.2C36.5 14.7 34.5 16.5 32 16.5C29.5 16.5 27.5 14.7 27.5 12.2C27.5 9.2 32 4 32 4Z"
        fill="#111111"
      />
      {/* Candle */}
      <rect x="29.5" y="18.5" width="5" height="6" rx="1.5" fill="#111111" />
      {/* Top Tier */}
      <path
        d="M19 29C19 27.3 20.3 26 22 26H42C43.7 26 45 27.3 45 29V35.5H19V29Z"
        fill="#111111"
      />
      {/* Bottom Tier (with 3px gap for clear separation) */}
      <path
        d="M12 41.5C12 39.8 13.3 38.5 15 38.5H49C50.7 38.5 52 39.8 52 41.5V50H12V41.5Z"
        fill="#111111"
      />
      {/* Cake Stand Plate + Pedestal */}
      <rect x="7" y="53" width="50" height="3" rx="1.5" fill="#111111" />
      <path d="M27 56H37L35.5 60H28.5L27 56Z" fill="#111111" />
      <rect x="21" y="59.5" width="22" height="2.5" rx="1.25" fill="#111111" />
    </svg>
  );
}

export default function CustomerLoginPage() {
  const router = useRouter();
  const { refreshCustomer } = useCart();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [step, setStep] = useState<'identifier' | 'password'>('identifier');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your email or mobile number.');
      return;
    }
    setStep('password');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/customer/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      await refreshCustomer();
      router.push('/account');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCustomer = () => {
    setError('');
    setIdentifier('priya@example.com');
    setPassword('Priya123!');
    setStep('password');
  };

  return (
    <AppShell>
      <div className="min-h-[calc(100vh-140px)] bg-[#F7F7F7] flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-[400px] sm:bg-white sm:rounded-3xl sm:border sm:border-neutral-200 sm:p-8 sm:shadow-sm space-y-6">
          {/* Minimalist Black Cake Logo + Heading */}
          <div className="text-center space-y-4">
            <BlackCakeLogo />
            <h1 className="text-[26px] font-bold tracking-tight text-[#111111]">
              Log in or sign up
            </h1>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {step === 'identifier' ? (
            <form onSubmit={handleContinue} className="space-y-3.5">
              <div className="relative">
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Email or mobile number"
                  autoComplete="email"
                  className="w-full h-12 px-4 pr-10 rounded-xl bg-[#EBEBEB] sm:bg-[#F2F2F2] text-[15px] text-[#111111] placeholder:text-neutral-500 border border-transparent focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
                />
                {identifier && (
                  <button
                    type="button"
                    onClick={() => setIdentifier('')}
                    aria-label="Clear input"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-neutral-400/80 hover:bg-neutral-500 text-white flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-xl bg-[#111111] hover:bg-black active:scale-[0.99] text-white font-semibold text-[15px] transition-all"
              >
                Continue
              </button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#EBEBEB] sm:bg-[#F2F2F2] text-xs">
                <span className="font-medium text-[#111111] truncate">{identifier}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('identifier');
                    setError('');
                  }}
                  className="font-semibold text-neutral-600 hover:text-[#111111] ml-3 shrink-0"
                >
                  Change
                </button>
              </div>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full h-12 px-4 pr-11 rounded-xl bg-[#EBEBEB] sm:bg-[#F2F2F2] text-[15px] text-[#111111] placeholder:text-neutral-500 border border-transparent focus:border-[#111111] focus:bg-white focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-[#111111]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              <div className="flex justify-end">
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-neutral-600 hover:text-[#111111] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-xl bg-[#111111] hover:bg-black active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-[15px] transition-all"
              >
                {loading ? 'Signing in...' : 'Continue'}
              </button>
            </form>
          )}

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-neutral-200" />
            <span className="text-xs font-medium text-neutral-500">or</span>
            <div className="h-px flex-1 bg-neutral-200" />
          </div>

          {/* Secondary Action Buttons */}
          <div className="space-y-3">
            <Link
              href="/register"
              className="w-full h-12 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-300 text-[#111111] font-semibold text-[14px] flex items-center justify-center gap-2.5 transition-colors"
            >
              <UserPlus className="w-4 h-4" />
              <span>Create a new account</span>
            </Link>

            <button
              type="button"
              onClick={fillDemoCustomer}
              className="w-full h-12 rounded-xl bg-white hover:bg-neutral-50 border border-neutral-300 text-[#111111] font-semibold text-[14px] flex items-center justify-center gap-2.5 transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Try Demo Account (Priya)</span>
            </button>
          </div>

          <div className="pt-2 text-center">
            <Link
              href="/admin/login"
              className="text-xs font-medium text-neutral-500 hover:text-[#111111] transition-colors"
            >
              Bakery Staff? Go to Admin Login &rarr;
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
