import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Archivo_Black, DM_Sans } from "next/font/google";

import "./globals.css";
import SiteHeader from "@/components/site-header";

const archivoBlack = Archivo_Black({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-archivo-black",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BESOK_LIBUR — Agenda akhir pekan Jakarta",
  description: "Kurasi acara Jakarta untuk akhir pekan: musik, seni, makanan, dan olahraga.",
  openGraph: {
    title: "BESOK_LIBUR",
    description: "Kurasi acara Jakarta, tanpa algoritma.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#000000",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <body className={`${archivoBlack.variable} ${dmSans.variable} bg-black text-white antialiased`}>
        <a className="skip-link" href="#main">Lewati ke konten utama</a>
        <div className="crt-overlay" aria-hidden="true" />

        <SiteHeader />

        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>

        <footer className="border-brutal-t mt-24 px-6 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <span
              className="text-sm font-black tracking-tighter text-zinc-600"
              style={{ fontFamily: "var(--font-archivo-black)" }}
            >
              BESOK_LIBUR
            </span>
            <span className="text-xs text-zinc-700">
              Agenda akhir pekan Jakarta, dikurasi manual.
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
