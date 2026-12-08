import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { Besley, Public_Sans } from "next/font/google";

import "./globals.css";
import SiteHeader from "@/components/site-header";

const besley = Besley({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-besley",
  display: "swap",
});

const publicSans = Public_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-public",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Besok Libur, agenda akhir pekan Jakarta",
    template: "%s · Besok Libur",
  },
  description:
    "Kalender acara Jakarta: satu halaman untuk satu tanggal, berisi musik, kuliner, seni, dan olahraga akhir pekan.",
  openGraph: {
    title: "Besok Libur",
    description: "Satu tanggal, satu halaman acara Jakarta.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f7f3eb",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id" className={`${besley.variable} ${publicSans.variable}`}>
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
              Besok Libur
            </Link>
            <span>Agenda akhir pekan Jakarta, dikurasi manual.</span>
            <Link href="/saved" className="btn-text">
              Acara tersimpan
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
