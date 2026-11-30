'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import AppShell from '@/components/AppShell';
import { useCart } from '@/context/CartContext';
import { Lock, Mail, ArrowRight, AlertCircle } from 'lucide-react';

export default function CustomerLoginPage() {
  const router = useRouter();
  const { refreshCustomer } = useCart();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

  return (
    <AppShell>
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="bg-white p-8 rounded-3xl border border-bakery-200 shadow-xl space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-black font-serif text-charcoal">Welcome Back</h1>
            <p className="text-xs text-chocolate/80">
              Sign in to track orders, reuse saved addresses, and reorder favorites
            </p>
          </div>

          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-charcoal block mb-1">
                Email or Mobile Number
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="priya@example.com or 9876543210"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-bold text-charcoal">Password</label>
                <Link href="/forgot-password" className="text-[11px] text-chocolate hover:underline font-semibold">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bakery-200 text-xs"
                />
              </div>
            </div>

            <div className="p-3 bg-cream rounded-xl border border-bakery-200 text-[11px] text-charcoal/80">
              <p className="font-bold">Demo Customer Account:</p>
              <p>Email: <code>priya@example.com</code> • Password: <code>Priya123!</code></p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-chocolate hover:bg-bakery-800 text-cream py-3 rounded-2xl font-bold text-sm flex items-center justify-center gap-2"
            >
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <p className="text-center text-xs text-charcoal/80">
            New to Anvika Bakers?{' '}
            <Link href="/register" className="font-bold text-chocolate hover:underline">
              Create an Account
            </Link>
          </p>

          <div className="pt-3 border-t border-bakery-200/70 text-center">
            <Link
              href="/admin/login"
              className="text-[11px] font-semibold text-charcoal/70 hover:text-chocolate transition-colors"
            >
              Bakery Staff? Go to Admin Login &rarr;
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
