import type { Metadata, Viewport } from "next";
import { SwRegister } from '@/components/sw-register';
import type { ReactNode } from "react";
import Link from "next/link";
import localFont from "next/font/local";
import { connection } from "next/server";
import { TodayProvider } from "@/lib/today";

import "./globals.css";
import { Wordmark } from "@/components/logo";
import SiteHeader from "@/components/site-header";
import UndoBar from "@/components/undo-bar";

const display = localFont({
  src: "./fonts/dm-serif-display.woff2",
  weight: "400",
  display: "swap",
  variable: "--font-dm-serif",
});

const body = localFont({
  src: "./fonts/inter-tight.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-inter-tight",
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

const jakartaParts = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function jakartaNow() {
  const parts = Object.fromEntries(jakartaParts.formatToParts(new Date()).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}`;
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  await connection();
  const now = jakartaNow();
  return (
    <html lang="id" className={`${display.variable} ${body.variable}`}>
      <body>
        <SwRegister />
        <a className="skip-link" href="#main">
          Lewati ke konten utama
        </a>

        <TodayProvider value={now}>
          <SiteHeader />

          <main id="main" tabIndex={-1}>
            {children}
          </main>

          <UndoBar />
        </TodayProvider>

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
