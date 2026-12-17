'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { useCartStore } from '@/stores/useCartStore';
import {
  Menu,
  X,
  Coffee,
  FileText,
  ShoppingCart,
  LayoutDashboard,
  Package,
  Store,
  AlertTriangle,
  MessageSquareWarning,
  Tags,
  User,
  ClipboardList,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const { role, currentUser, logout } = useRoleStore();
  const cartItems = useCartStore((s) => s.items);
  const pathname = usePathname();
  const router = useRouter();

  const isLoggedIn = Boolean(currentUser);
  const totalCartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const handleLogout = useCallback(() => {
    logout();
    setProfileOpen(false);
    setMobileMenuOpen(false);
    router.push('/');
    router.refresh();
  }, [logout, router]);

  const navItems = !isLoggedIn
    ? [{ label: 'Marketplace', href: '/marketplace', icon: Coffee }]
    : role === 'admin'
    ? [
        { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
        { label: 'Vendor', href: '/admin/vendors', icon: Store },
        { label: 'Komplain', href: '/admin/complaints', icon: AlertTriangle },
        { label: 'Ulasan', href: '/admin/reviews', icon: MessageSquareWarning },
        { label: 'Kategori', href: '/admin/categories', icon: Tags },
      ]
    : role === 'seller'
    ? [
        { label: 'Dashboard Seller', href: '/seller/dashboard', icon: LayoutDashboard },
        { label: 'RFQ Masuk', href: '/seller/rfq/rfq-001', icon: FileText },
        { label: 'Katalog Produk', href: '/marketplace', icon: Package },
      ]
    : [
        { label: 'Marketplace', href: '/marketplace', icon: Coffee },
        { label: 'RFQ Saya', href: '/rfq', icon: FileText },
      ];

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-border bg-[#FDFBF7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="group flex flex-col" aria-label="Flojava Beranda">
          <span className="font-serif text-2xl font-bold tracking-tight text-primary group-hover:text-caramel transition-colors">
            Flojava
          </span>
          <span className="-mt-1 font-sans text-[10px] font-medium uppercase tracking-widest text-muted">
            Specialty Coffee &amp; More
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-cream text-primary font-semibold'
                    : 'text-text-dark/80 hover:bg-cream/70 hover:text-primary'
                )}
              >
                <Icon className="h-4 w-4 text-secondary" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Side: Cart & Auth/Profile Dropdown */}
        <div className="flex items-center gap-3">
          {isLoggedIn && currentUser ? (
            <>
              {role === 'buyer' && (
                <Link
                  href="/cart"
                  aria-label="Keranjang Saya"
                  className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-white text-primary hover:border-caramel hover:text-caramel transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {totalCartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-bold text-white shadow">
                      {totalCartCount}
                    </span>
                  )}
                </Link>
              )}

              {/* Hover/Click Dropdown Menu */}
              <div
                className="relative hidden sm:block"
                onMouseEnter={() => setProfileOpen(true)}
                onMouseLeave={() => setProfileOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setProfileOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full border border-border bg-white pl-1.5 pr-3 py-1 text-xs font-semibold text-primary hover:border-primary transition-colors"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white uppercase">
                    {currentUser.name.charAt(0)}
                  </span>
                  <span className="max-w-[120px] truncate">
                    {currentUser.username || currentUser.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full pt-1.5 w-48 z-50">
                    <div className="rounded-2xl border border-border bg-white py-1.5 shadow-xl">
                      <Link
                        href="/user/profile"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text-dark hover:bg-cream hover:text-primary"
                      >
                        <User className="h-3.5 w-3.5 text-secondary" />
                        <span>Akun Saya</span>
                      </Link>
                      <Link
                        href="/user/purchase"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-text-dark hover:bg-cream hover:text-primary"
                      >
                        <ClipboardList className="h-3.5 w-3.5 text-secondary" />
                        <span>Pesanan Saya</span>
                      </Link>
                      <div className="my-1 border-t border-border/60" />
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-left text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2 text-xs font-bold">
              <Link
                href="/login?mode=register"
                className="rounded-lg px-3 py-2 text-text-dark/80 hover:text-primary transition-colors"
              >
                Daftar
              </Link>
              <span className="text-border">|</span>
              <Link
                href="/login"
                className="rounded-xl bg-primary px-4 py-2 text-white shadow-sm hover:bg-[#152e22] transition-colors"
              >
                Masuk
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-text-dark hover:bg-cream md:hidden"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-b border-border bg-[#FDFBF7] px-4 py-3 shadow-lg space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-dark hover:bg-cream"
              >
                <Icon className="h-4 w-4 text-secondary" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          {currentUser ? (
            <div className="pt-2 border-t border-border space-y-1">
              <Link
                href="/user/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-dark hover:bg-cream"
              >
                <User className="h-4 w-4 text-secondary" />
                <span>Akun Saya</span>
              </Link>
              <Link
                href="/user/purchase"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-text-dark hover:bg-cream"
              >
                <ClipboardList className="h-4 w-4 text-secondary" />
                <span>Pesanan Saya</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                <span>Log Out</span>
              </button>
            </div>
          ) : (
            <div className="pt-2 flex gap-2">
              <Link
                href="/login?mode=register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-xl border border-border bg-white py-2 text-center text-xs font-bold text-primary"
              >
                Daftar
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 rounded-xl bg-primary py-2 text-center text-xs font-bold text-white"
              >
                Masuk
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
