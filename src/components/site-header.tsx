"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Mark, Wordmark } from "@/components/logo";
import { useEventStore } from "@/lib/store";
import { useMounted } from "@/lib/today";

export default function SiteHeader() {
  const pathname = usePathname();
  const mounted = useMounted();
  const savedCount = useEventStore((state) => state.saved.length);

  const items = [
    { href: "/", label: "Kalender", match: (path: string) => path === "/" || path.startsWith("/event/") },
    {
      href: "/saved",
      label: mounted && savedCount > 0 ? `Tersimpan (${savedCount})` : "Tersimpan",
      match: (path: string) => path === "/saved",
    },
  ];

  return (
    <header className="site-header">
      <div className="shell site-header-inner">
        <Link href="/" className="wordmark" aria-label="Tanggalan, ke kalender">
          <Mark className="wordmark-mark" />
          <Wordmark className="wordmark-art" />
        </Link>

        <nav aria-label="Navigasi utama">
          <ul className="site-nav">
            {items.map((item) => {
              const active = item.match(pathname);
              return (
                <li key={item.href} className="site-nav-item">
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
