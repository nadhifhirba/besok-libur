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
    <header className="site-header">
      <div className="shell site-header-inner">
        <Link href="/" className="wordmark" aria-label="Besok Libur, ke agenda">
          Besok Libur
        </Link>

        <nav aria-label="Navigasi utama">
          <ul className="site-nav">
            {items.map((item) => {
              const active = pathname === item.href;
              return (
                <li {...{ key: item.href }} className="site-nav-item">
                  <Link href={item.href} aria-current={active ? "page" : undefined} className="nav-link">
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
