import type { Metadata } from 'next';
import './globals.css';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { RoleSwitcher } from '@/components/layout/RoleSwitcher';
import { ToastContainer } from '@/components/ui/Toast';

export const metadata: Metadata = {
  title: 'Flojava — Specialty Coffee, Cocoa, Spices & Wellness',
  description:
    'B2B2C Specialty Commodity Marketplace Indonesia. Hubungkan langsung koperasi petani kopi, kakao, dan rempah Nusantara dengan roastery dan industri melalui sistem negosiasi RFQ interaktif.',
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="bg-bg min-h-screen flex flex-col font-sans text-text-dark antialiased selection:bg-caramel/20 selection:text-primary">
        <Navbar />
        <main className="flex-1 w-full">{children}</main>
        <Footer />
        <RoleSwitcher />
        <ToastContainer />
      </body>
    </html>
  );
}
