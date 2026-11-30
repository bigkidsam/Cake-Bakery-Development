'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { useCart } from '@/context/CartContext';
import { ArrowRight, AlertCircle } from 'lucide-react';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const { refreshCustomer } = useCart();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/customer/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, phone, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Registration failed');
      await refreshCustomer();
      router.push('/account');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="bg-white p-8 rounded-3xl border border-bakery-200 shadow-xl space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-black font-serif text-charcoal">Create Your Account</h1>
            <p className="text-xs text-chocolate/80">
              Join Anvika Bakers for faster Lucknow checkout &amp; order tracking
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Full Name *"
              className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
            />
            <input
              type="tel"
              required
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-Digit Mobile Number *"
              className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
            />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address *"
              className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 characters) *"
              className="w-full px-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-chocolate hover:bg-bakery-800 text-cream py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Creating Account...' : 'Register'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-charcoal/80">
            Already have an account?{' '}
            <Link href="/login" className="font-bold text-chocolate hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
