'use client';

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, Mail, ArrowRight, AlertCircle, Eye, EyeOff, ShieldCheck, ArrowLeft } from 'lucide-react';

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid administrator credentials');
      }

      const nextParam = searchParams.get('next');
      const safeNext =
        nextParam && nextParam.startsWith('/admin/') && !nextParam.startsWith('//')
          ? nextParam
          : '/admin/dashboard';

      router.push(safeNext);
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#021811] via-[#073D2C] to-[#03231A] p-4 sm:p-6 relative overflow-hidden">
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-khair-gold/15 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-khair-botanical/25 blur-3xl pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/20 to-black/60 pointer-events-none" />

      <div className="relative z-10 w-full max-w-md bg-white rounded-[28px] p-7 sm:p-10 shadow-2xl border border-khair-gold/30 space-y-6">
        <div className="text-center space-y-3">
          <div className="py-1">
            <img
              src="/images/branding/khair-logotext.png"
              alt="KHAIR International"
              className="h-10 sm:h-12 w-auto mx-auto object-contain"
            />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-khair-warmIvory/80 border border-khair-gold/30">
            <span className="w-1.5 h-1.5 rounded-full bg-khair-gold animate-pulse" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-khair-botanical">
              ADMINISTRATION CMS
            </span>
          </div>

          <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
            Authorized staff portal to manage departments, doctors, media, and incoming patient appointments.
          </p>
        </div>

        {error && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2.5 shadow-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
            <span className="font-medium">{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-gray-700 mb-1.5">
              Administrator Email *
            </label>
            <div className="relative">
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                placeholder="staff@khair.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 pl-10 text-xs rounded-xl border border-khair-softBeige bg-gray-50/50 focus:bg-white focus:border-khair-gold focus:ring-1 focus:ring-khair-gold outline-none transition-all placeholder:text-gray-400"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
            </div>
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-gray-700 mb-1.5">
              Password *
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pl-10 pr-10 text-xs rounded-xl border border-khair-softBeige bg-gray-50/50 focus:bg-white focus:border-khair-gold focus:ring-1 focus:ring-khair-gold outline-none transition-all placeholder:text-gray-400"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5 pointer-events-none" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3.5 top-3 text-gray-400 hover:text-gray-600 p-0.5 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl shadow-lg shadow-khair-deepForest/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer hover:-translate-y-0.5"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-gray-500">
          <Link
            href="/en"
            className="inline-flex items-center gap-1.5 text-gray-500 hover:text-khair-deepForest font-medium transition-colors"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Return to Website</span>
          </Link>

          <div className="flex items-center gap-1.5 text-gray-400">
            <ShieldCheck className="w-3.5 h-3.5 text-khair-botanical" />
            <span>Supabase Auth Protected</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#073D2C]" />}>
      <LoginFormInner />
    </Suspense>
  );
}
