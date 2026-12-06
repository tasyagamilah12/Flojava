import React from 'react';
import Link from 'next/link';
import { Mail, Phone, MapPin, ShieldCheck, HeartHandshake } from 'lucide-react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border/20 bg-[#1B3B2B] text-white/70" role="contentinfo">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          {/* Column 1: Brand Description */}
          <div className="space-y-4">
            <div className="flex flex-col">
              <span className="font-serif text-3xl font-bold tracking-tight text-white">
                Flojava
              </span>
              <span className="text-xs uppercase tracking-widest text-caramel font-semibold">
                Marketplace Komoditas Specialty Indonesia
              </span>
            </div>
            <p className="text-sm leading-relaxed text-white/70 max-w-sm">
              Platform B2B2C Hybrid pertama di Indonesia yang menghubungkan langsung koperasi petani
              kopi, kakao, dan rempah nusantara dengan roastery, kafe, dan pabrik pengolahan melalui
              sistem negosiasi RFQ digital transparan dan rekening bersama (escrow).
            </p>
            <div className="flex items-center gap-3 pt-2 text-xs text-caramel font-medium">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Kualitas Teruji Lab
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                Fair Trade Escrow
              </span>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-white tracking-wide">
              Navigasi Cepat
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/marketplace" className="hover:text-caramel transition-colors">
                  Katalog Marketplace Komoditas
                </Link>
              </li>
              <li>
                <Link href="/marketplace?category=coffee" className="hover:text-caramel transition-colors">
                  Kopi Arabika &amp; Robusta Single Origin
                </Link>
              </li>
              <li>
                <Link href="/marketplace?category=spices" className="hover:text-caramel transition-colors">
                  Rempah Organik &amp; Hasil Kebun
                </Link>
              </li>
              <li>
                <Link href="/seller/dashboard" className="hover:text-caramel transition-colors">
                  Dashboard Penjual (Koperasi Petani)
                </Link>
              </li>
              <li>
                <Link href="/demo" className="text-caramel font-semibold hover:underline">
                  🎬 Showcase Skenario Demo GEMASTIK
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact & Headquarters */}
          <div className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-white tracking-wide">
              Kantor &amp; Hub Perdagangan
            </h3>
            <ul className="space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-caramel shrink-0 mt-0.5" aria-hidden="true" />
                <span>Gedung Inovasi Agroteknologi, Jl. Agraria Nusantara No. 19, Bandung &amp; Flores Hub</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-caramel shrink-0" aria-hidden="true" />
                <span>+62 (022) 8765-4321 / +62 812-3456-7890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-caramel shrink-0" aria-hidden="true" />
                <span>kontrak@flojava.id · b2b@flojava.id</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-white/50">
          <p>© 2026 Flojava — GEMASTIK XIX Entry</p>
          <p className="mt-2 sm:mt-0 font-mono text-[11px] text-white/40">
            Specialty Commodity Marketplace · Interactive RFQ Engine Prototype
          </p>
        </div>
      </div>
    </footer>
  );
}
