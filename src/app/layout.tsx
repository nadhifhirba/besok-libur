import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { DM_Serif_Display, Inter_Tight } from "next/font/google";

import "./globals.css";
import SiteHeader from "@/components/site-header";

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-dm-serif",
  display: "swap",
});

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

export const metadata: Metadata = {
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
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${dmSerif.variable} ${interTight.variable}`}>
      <body>
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>

        <SiteHeader />

        <main id="main" tabIndex={-1}>
          {children}
        </main>

        <footer className="site-footer">
          <div className="shell site-footer-inner">
            <Link href="/" className="wordmark">
              Tanggalan<span className="wordmark-dot" aria-hidden="true" />
            </Link>
            <span>Tanggal merah mengikuti SKB 3 Menteri 2026. Acara dikurasi manual.</span>
            <Link href="/saved" className="btn-text">
              Acara tersimpan
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
