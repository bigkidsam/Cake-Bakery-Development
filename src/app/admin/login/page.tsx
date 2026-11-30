'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Lock, Mail, ArrowRight, AlertCircle, ArrowLeft } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@anvikabakers.com');
  const [password, setPassword] = useState('AnvikaAdmin2026!');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Authentication failed');

      router.push('/admin/orders');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bakery-950 flex flex-col justify-center items-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-2xl border border-bakery-800 space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-bakery-700 hover:text-bakery-950 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Storefront</span>
        </Link>

        <div className="text-center space-y-2">
          <img
            src="/images/anvika-logo.jpg"
            alt="Anvika Bakers — Home Baked Cakes"
            className="w-20 h-20 rounded-full object-cover border-2 border-[#C5A477] mx-auto shadow-lg"
          />
          <h1 className="text-2xl font-bold font-serif text-bakery-950">
            Anvika Bakery Admin
          </h1>
          <p className="text-xs text-bakery-600">
            Kitchen Display System &amp; Catalog Management
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-bakery-900 block mb-1">
              Admin Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bakery-200 text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-bakery-900 block mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-bakery-200 text-xs focus:ring-2 focus:ring-bakery-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 bg-bakery-50 border border-bakery-200 rounded-xl text-[11px] text-bakery-700">
            <p className="font-semibold text-bakery-900">Default Staff Credentials:</p>
            <p>Email: <code className="font-mono text-bakery-600">admin@anvikabakers.com</code></p>
            <p>Password: <code className="font-mono text-bakery-600">AnvikaAdmin2026!</code></p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-bakery-600 hover:bg-bakery-700 text-white py-3 rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
          >
            {loading ? <span>Authenticating...</span> : <span>Sign In to Dashboard</span>}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
