'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { Role } from '@/types/user';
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
  LogIn,
  LogOut,
} from 'lucide-react';
import { cn } from '@/utils/cn';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  badge?: string;
}

const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: 'Marketplace', href: '/marketplace', icon: Coffee },
];

const BUYER_NAV_ITEMS: NavItem[] = [
  { label: 'Marketplace', href: '/marketplace', icon: Coffee },
  { label: 'RFQ Saya', href: '/rfq', icon: FileText },
  { label: 'Checkout', href: '/checkout', icon: ShoppingCart },
];

const SELLER_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard Seller', href: '/seller/dashboard', icon: LayoutDashboard },
  { label: 'RFQ Masuk', href: '/seller/rfq/rfq-001', icon: FileText },
  { label: 'Katalog Produk', href: '/marketplace', icon: Package },
];

const ADMIN_NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Vendor', href: '/admin/vendors', icon: Store },
  { label: 'Komplain', href: '/admin/complaints', icon: AlertTriangle },
  { label: 'Ulasan', href: '/admin/reviews', icon: MessageSquareWarning },
  { label: 'Kategori', href: '/admin/categories', icon: Tags },
];

function getNavItems(isLoggedIn: boolean, role: Role): NavItem[] {
  if (!isLoggedIn) return PUBLIC_NAV_ITEMS;
  if (role === 'admin') return ADMIN_NAV_ITEMS;
  if (role === 'seller') return SELLER_NAV_ITEMS;
  return BUYER_NAV_ITEMS;
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { role, currentUser, logout } = useRoleStore();
  const pathname = usePathname();
  const router = useRouter();

  const isLoggedIn = Boolean(currentUser);
  const navItems = getNavItems(isLoggedIn, role);

  const toggleMobileMenu = useCallback(() => {
    setMobileMenuOpen((prev) => !prev);
  }, []);

  const closeMobileMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  const handleLogout = useCallback(() => {
    logout();
    setMobileMenuOpen(false);
    router.push('/login');
    router.refresh();
  }, [logout, router]);

  return (
    <header className="sticky top-0 z-40 h-16 w-full border-b border-border bg-[#FDFBF7]/95 backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/"
          className="group flex flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Flojava Beranda"
        >
          <span className="font-serif text-2xl font-bold tracking-tight text-primary transition-colors group-hover:text-caramel sm:text-[26px]">
            Flojava
          </span>
          <span className="-mt-1 font-sans text-[10px] font-medium uppercase tracking-widest text-muted">
            Specialty Coffee &amp; More
          </span>
        </Link>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Navigasi Utama"
          className="hidden md:flex md:items-center md:gap-1 lg:gap-2"
        >
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            const IconComponent = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  'relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-cream text-primary font-semibold'
                    : 'text-text-dark/80 hover:bg-cream/70 hover:text-primary'
                )}
                aria-current={isActive ? 'page' : undefined}
              >
                <IconComponent className="h-4 w-4 text-secondary" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Auth Status & Action Button */}
        <div className="flex items-center gap-3">
          {currentUser ? (
            <>
              <div
                className={cn(
                  'hidden sm:flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium',
                  role === 'admin'
                    ? 'bg-espresso border-espresso text-white'
                    : 'bg-cream border-border text-text-dark'
                )}
              >
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    role === 'buyer' ? 'bg-emerald-600' : 'bg-caramel'
                  )}
                  aria-hidden="true"
                />
                <span className={cn('font-semibold', role === 'admin' ? 'text-white' : 'text-primary')}>
                  {currentUser.name}
                </span>
                <span
                  className={cn(
                    'rounded px-1.5 py-0.5 text-[10px] font-bold uppercase',
                    role === 'admin'
                      ? 'bg-white/15 text-white'
                      : 'bg-primary/10 text-primary'
                  )}
                >
                  {currentUser.role}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-50 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#152e22] transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Masuk</span>
            </Link>
          )}

          {/* Hamburger button (Mobile) */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            aria-label={mobileMenuOpen ? 'Tutup navigasi' : 'Buka navigasi'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex items-center justify-center rounded-lg p-2 text-text-dark hover:bg-cream md:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Navigasi Mobile"
          className="md:hidden border-b border-border bg-[#FDFBF7] px-4 pt-2 pb-4 shadow-lg"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href ||
                (item.href !== '/' && pathname.startsWith(`${item.href}/`));
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className={cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-base font-medium transition-colors',
                    isActive
                      ? 'bg-cream text-primary font-semibold'
                      : 'text-text-dark/80 hover:bg-cream hover:text-primary'
                  )}
                >
                  <IconComponent className="h-5 w-5 text-secondary" aria-hidden="true" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {currentUser ? (
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-sm font-bold text-red-700"
              >
                <LogOut className="h-4 w-4" />
                <span>Keluar ({currentUser.name})</span>
              </button>
            ) : (
              <Link
                href="/login"
                onClick={closeMobileMenu}
                className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-white"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk ke Akun</span>
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
