import type { Metadata, Viewport } from "next";
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from "react";
import Link from "next/link";
import "@fontsource/dm-serif-display/400.css";
import { Schibsted_Grotesk } from "next/font/google";

import "./globals.css";
import { Wordmark } from "@/components/logo";
import SiteHeader from "@/components/site-header";
import UndoBar from "@/components/undo-bar";

const body = Schibsted_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "700"],
  display: "swap",
  variable: "--font-schibsted",
});

export const metadata: Metadata = {
  appleWebApp: { capable: true, title: 'Tanggalan', statusBarStyle: 'default' },
  icons: { apple: '/icons/apple-touch-icon.png' },
  title: {
    default: "Tanggalan, apakah besok libur?",
    template: "%s · Tanggalan",
  },
  description:
    "Tanggalan menjawab satu hal: besok libur atau masuk. Kalender tanggal merah, pasaran Jawa, dan acara akhir pekan Jakarta.",
  openGraph: {
    title: "Tanggalan",
    description: "Besok libur atau masuk? Kalender tanggal merah dan acara akhir pekan Jakarta.",
  },
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={body.variable}>
      <body>
        <SwRegister />
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>

        <SiteHeader />

        <main id="main" tabIndex={-1}>
          {children}
        </main>

        <UndoBar />

        <footer className="site-footer">
          <div className="shell site-footer-inner">
            <Link href="/" className="wordmark" aria-label="Tanggalan, ke kalender">
              <Wordmark className="wordmark-art" />
            </Link>
            <span>Tanggal merah mengikuti SKB 3 Menteri 2026. Acara dikurasi manual.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
