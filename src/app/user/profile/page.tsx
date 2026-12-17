'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { User, MapPin, ClipboardList, CheckCircle2 } from 'lucide-react';
import { cn } from '@/utils/cn';

export default function UserProfilePage() {
  const router = useRouter();
  const { currentUser, updateProfile, saveAddress } = useRoleStore();

  const [tab, setTab] = useState<'profil' | 'alamat'>('profil');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const [name, setName] = useState(currentUser?.name ?? '');
  const [phone, setPhone] = useState(currentUser?.phone ?? '');
  const [organization, setOrganization] = useState(currentUser?.organization ?? '');

  const [recipientName, setRecipientName] = useState(currentUser?.address?.recipientName ?? currentUser?.name ?? '');
  const [addrPhone, setAddrPhone] = useState(currentUser?.address?.phone ?? currentUser?.phone ?? '');
  const [fullAddress, setFullAddress] = useState(currentUser?.address?.fullAddress ?? '');
  const [city, setCity] = useState(currentUser?.address?.city ?? '');
  const [postalCode, setPostalCode] = useState(currentUser?.address?.postalCode ?? '');

  useEffect(() => {
    if (!currentUser) {
      router.replace('/login?redirect=/user/profile');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({ name, phone, organization });
    setSavedMsg('Profil berhasil diperbarui.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    saveAddress({ recipientName, phone: addrPhone, fullAddress, city, postalCode });
    setSavedMsg('Alamat pengiriman berhasil disimpan.');
    setTimeout(() => setSavedMsg(null), 3000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-6">
      {/* Sidebar Akun */}
      <aside className="md:col-span-3 rounded-3xl border border-border bg-white p-5 space-y-4 h-fit">
        <div className="flex items-center gap-3 pb-3 border-b border-border">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-white font-serif font-bold text-lg uppercase">
            {currentUser.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-primary truncate">{currentUser.username}</p>
            <p className="text-[11px] text-muted capitalize">{currentUser.role}</p>
          </div>
        </div>

        <nav className="space-y-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab('profil')}
            className={cn(
              'w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left',
              tab === 'profil' ? 'bg-cream text-primary' : 'text-muted hover:text-primary'
            )}
          >
            <User className="h-4 w-4" /> Profil
          </button>
          <button
            type="button"
            onClick={() => setTab('alamat')}
            className={cn(
              'w-full flex items-center gap-2 rounded-xl px-3 py-2 text-left',
              tab === 'alamat' ? 'bg-cream text-primary' : 'text-muted hover:text-primary'
            )}
          >
            <MapPin className="h-4 w-4" /> Alamat Pengiriman
          </button>
          <Link
            href="/user/purchase"
            className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-muted hover:text-primary hover:bg-cream/50"
          >
            <ClipboardList className="h-4 w-4" /> Pesanan Saya
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="md:col-span-9 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-5">
        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" /> {savedMsg}
          </div>
        )}

        {tab === 'profil' ? (
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="border-b border-border pb-3">
              <h1 className="font-serif text-2xl font-bold text-primary">Profil Saya</h1>
              <p className="text-xs text-muted">Kelola informasi profil Anda untuk keamanan akun.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Username</label>
                <input disabled value={currentUser.username} className="w-full rounded-xl border border-border bg-cream/40 px-3 py-2 text-muted" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Email</label>
                <input disabled value={currentUser.email} className="w-full rounded-xl border border-border bg-cream/40 px-3 py-2 text-muted" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Nama Lengkap</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Nomor Telepon</label>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="08xxxxxxxxxx" className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-muted mb-1">Nama Usaha / Koperasi</label>
                <input value={organization} onChange={(e) => setOrganization(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
            </div>

            <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-[#152e22]">
              Simpan Perubahan
            </button>
          </form>
        ) : (
          <form onSubmit={handleSaveAddress} className="space-y-4">
            <div className="border-b border-border pb-3">
              <h1 className="font-serif text-2xl font-bold text-primary">Alamat Pengiriman</h1>
              <p className="text-xs text-muted">Digunakan otomatis saat Anda melakukan Checkout.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Nama Penerima</label>
                <input required value={recipientName} onChange={(e) => setRecipientName(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-1">No. Telepon Penerima</label>
                <input required value={addrPhone} onChange={(e) => setAddrPhone(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-muted mb-1">Alamat Lengkap (Jalan, No, RT/RW)</label>
                <textarea required rows={3} value={fullAddress} onChange={(e) => setFullAddress(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Kota / Kabupaten &amp; Provinsi</label>
                <input required value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
              <div>
                <label className="block text-xs font-bold text-muted mb-1">Kode Pos</label>
                <input required value={postalCode} onChange={(e) => setPostalCode(e.target.value)} className="w-full rounded-xl border border-border px-3 py-2" />
              </div>
            </div>

            <button type="submit" className="rounded-xl bg-primary px-6 py-2.5 text-xs font-bold text-white hover:bg-[#152e22]">
              Simpan Alamat
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
