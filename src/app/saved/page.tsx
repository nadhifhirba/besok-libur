"use client";

import { useMemo } from "react";
import Link from "next/link";

import { Mark } from "@/components/logo";
import { AgendaList } from "@/components/agenda-list";
import { MonthGrid, TearStrip } from "@/components/sheet";
import { useEventStore } from "@/lib/store";
import { useMounted, useToday } from "@/lib/today";
import { buildMonthCells, monthNames, sortBySoonest } from "@/lib/event-utils";
import type { EventItem } from "@/lib/seed";

export default function SavedPage() {
  const events = useEventStore((state) => state.events);
  const savedIds = useEventStore((state) => state.saved);
  const mounted = useMounted();
  const today = useToday();
  const savedEvents = useMemo(
    () => (mounted ? sortBySoonest(events.filter((event) => savedIds.includes(event.id))) : []),
    [events, savedIds, mounted],
  );

  const monthKey = (savedEvents[0]?.date ?? today).slice(0, 7);
  const year = Number(monthKey.slice(0, 4));
  const monthNumber = Number(monthKey.slice(5, 7));
  const cells = useMemo(() => buildMonthCells(year, monthNumber - 1), [year, monthNumber]);
  const byDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const event of savedEvents) {
      if (!event.date.startsWith(monthKey)) continue;
      map.set(event.date, [...(map.get(event.date) ?? []), event]);
    }
    return map;
  }, [savedEvents, monthKey]);

  return (
    <section className="shell leaf-saved">
      <article className="leaf">
        <TearStrip title={monthNames[monthNumber - 1]} sub={String(year)} heading={false} />
        <div className="leaf-body leaf-body--saved" data-empty={savedEvents.length === 0}>
          <div className="pick">
            <h1 className="pick-title">Tersimpan</h1>
            <p className="pick-desc">
              {savedEvents.length > 0
                ? `${savedEvents.length} acara, disimpan di peramban ini saja. Lepas yang jadwalnya berubah; ada 8 detik untuk membatalkan.`
                : "Belum ada acara. Simpan dari daftar agenda, dan acaranya muncul di sini."}
            </p>
            {savedEvents.length > 0 ? (
              <div className="saved-list" aria-label="Daftar acara tersimpan" role="region">
                <AgendaList events={savedEvents} />
              </div>
            ) : (
              <div className="empty-saved">
                <Mark className="empty-mark" />
                <p className="empty-note">
                  Tombol simpan ada di tiap baris agenda dan di halaman acara. Yang kamu simpan tetap ada di peramban ini,
                  jadi aman ditutup.
                </p>
              </div>
            )}
            <div className="pick-actions">
              <Link className={savedEvents.length > 0 ? "btn btn-line" : "btn"} href="/">
                Cari acara lain
              </Link>
            </div>
          </div>
          {savedEvents.length > 0 ? (
          <div className="leaf-date">
            <MonthGrid
              cells={cells}
              byDate={byDate}
              selected={null}
              today={today}
              label={`Tanggal acara tersimpan, ${monthNames[monthNumber - 1]} ${year}`}
              mini
              linkFor={(date) => {
                const first = byDate.get(date)?.[0];
                return first ? `/event/${first.id}` : null;
              }}
            />
            <p className="mini-caption">
              {monthNames[monthNumber - 1]} {year}. Ketuk tanggal bertitik untuk membuka acaranya.
            </p>
          </div>
          ) : (
            <picture className="leaf-date saved-art">
              <source media="(max-width: 1080px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/hero-800.webp"
                srcSet="/hero-800.webp 800w, /hero-1600.webp 1600w"
                sizes="(min-width: 1081px) 400px, 1px"
                width={1600}
                height={900}
                alt="Lembar kalender dengan tiga tanggal dihitamkan berderet dan sebuah koper di depannya."
                decoding="async"
              />
            </picture>
          )}
        </div>
      </article>
    </section>
  );
}
