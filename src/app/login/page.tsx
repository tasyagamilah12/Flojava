'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { Role } from '@/types/user';
import { Lock, Mail, AlertCircle, LogIn, UserPlus, User, Building2 } from 'lucide-react';
import { cn } from '@/utils/cn';

function getDefaultHomeByRole(role: Role): string {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'seller') return '/seller/dashboard';
  return '/marketplace';
}

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get('redirect');
  const requiredRole = searchParams.get('requiredRole');
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'buyer';

  const { loginWithCredentials, registerAccount } = useRoleStore();

  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [registerRole, setRegisterRole] = useState<'buyer' | 'seller'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get('mode') === 'register') setMode('register');
    if (searchParams.get('role') === 'seller') setRegisterRole('seller');
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'login') {
      const res = loginWithCredentials(email, password);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const destination = redirectParam || getDefaultHomeByRole(res.user.role);
      router.push(destination);
      router.refresh();
    } else {
      const res = registerAccount({
        name,
        email,
        password,
        role: registerRole,
        organization,
      });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      const destination = redirectParam || getDefaultHomeByRole(res.user.role);
      router.push(destination);
      router.refresh();
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-border bg-white p-8 shadow-xl space-y-6">
        {/* Tab Masuk / Daftar */}
        <div className="grid grid-cols-2 rounded-2xl bg-cream p-1 border border-border">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError(null);
            }}
            className={cn(
              'rounded-xl py-2.5 text-xs font-bold transition-all',
              mode === 'login'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-dark/70 hover:text-primary'
            )}
          >
            Masuk Akun
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError(null);
            }}
            className={cn(
              'rounded-xl py-2.5 text-xs font-bold transition-all',
              mode === 'register'
                ? 'bg-primary text-white shadow-sm'
                : 'text-text-dark/70 hover:text-primary'
            )}
          >
            Daftar Baru
          </button>
        </div>

        <div className="text-center space-y-1">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary">
            {mode === 'login' ? 'Selamat Datang Kembali' : 'Buat Akun Flojava'}
          </h1>
          <p className="text-xs text-muted">
            {mode === 'login'
              ? 'Masuk dengan email terdaftar untuk melanjutkan transaksi Anda.'
              : 'Daftar menggunakan email aktif sebagai Pembeli atau Koperasi Penjual.'}
          </p>
        </div>

        {requiredRole && (
          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
            <span>
              Silakan masuk atau daftar sebagai{' '}
              <strong className="uppercase">{requiredRole}</strong> terlebih dahulu untuk melanjutkan.
            </span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                  Daftar Sebagai
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRegisterRole('buyer')}
                    className={cn(
                      'rounded-xl border py-2.5 px-3 text-xs font-bold transition-all',
                      registerRole === 'buyer'
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border bg-white text-muted hover:border-caramel'
                    )}
                  >
                    Pembeli (Buyer)
                  </button>
                  <button
                    type="button"
                    onClick={() => setRegisterRole('seller')}
                    className={cn(
                      'rounded-xl border py-2.5 px-3 text-xs font-bold transition-all',
                      registerRole === 'seller'
                        ? 'border-secondary bg-secondary/10 text-secondary'
                        : 'border-border bg-white text-muted hover:border-secondary'
                    )}
                  >
                    Penjual (Koperasi)
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                  Nama Lengkap
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama lengkap Anda"
                    className="w-full rounded-xl border border-border bg-[#FDFBF7] pl-10 pr-4 py-2.5 text-sm text-primary focus:border-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-muted">
                  {registerRole === 'seller' ? 'Nama Koperasi / Kebun' : 'Nama Usaha / Roastery (Opsional)'}
                </label>
                <div className="relative">
                  <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
                  <input
                    type="text"
                    value={organization}
                    onChange={(e) => setOrganization(e.target.value)}
                    placeholder={
                      registerRole === 'seller'
                        ? 'Contoh: Koperasi Tani Bajawa'
                        : 'Contoh: Kopi Senja Roastery'
                    }
                    className="w-full rounded-xl border border-border bg-[#FDFBF7] pl-10 pr-4 py-2.5 text-sm text-primary focus:border-primary focus:bg-white focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted">
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="emailanda@gmail.com"
                className="w-full rounded-xl border border-border bg-[#FDFBF7] pl-10 pr-4 py-2.5 text-sm text-primary focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-muted">
              Kata Sandi
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full rounded-xl border border-border bg-[#FDFBF7] pl-10 pr-4 py-2.5 text-sm text-primary focus:border-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#152e22] transition-colors"
          >
            {mode === 'login' ? (
              <>
                <LogIn className="h-4 w-4" />
                <span>Masuk Sekarang</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                <span>Daftar &amp; Lanjutkan</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-muted">Memuat portal autentikasi...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
