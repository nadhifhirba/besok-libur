"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Agenda" },
  { href: "/saved", label: "Tersimpan" },
];

export default function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-brutal-b bg-black/95 backdrop-blur-xl">
      <div className="flex items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-3 no-underline" aria-label="BESOK_LIBUR, ke halaman agenda">
          <h1
            className="text-2xl font-black tracking-tighter text-white"
            style={{ fontFamily: "var(--font-archivo-black)" }}
          >
            BESOK_
            <span className="text-zinc-700">LIBUR</span>
          </h1>
        </Link>

        <nav aria-label="Navigasi utama" className="flex items-center gap-2">
          <ul className="flex items-center gap-2">
            {items.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`nav-link${active ? " is-active" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
