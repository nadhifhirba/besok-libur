"use client";

import { useMemo } from "react";
import Link from "next/link";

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
    <>
      <section className="shell leaf-saved">
        <article className="leaf">
          <TearStrip title={monthNames[monthNumber - 1]} sub={String(year)} />
          <div className="leaf-body">
            <div className="leaf-date">
              <MonthGrid
                cells={cells}
                byDate={byDate}
                selected={null}
                today={today}
                label={`Tanggal acara tersimpan, ${monthNames[monthNumber - 1]} ${year}`}
                mini
              />
              <p className="mini-caption">
                {monthNames[monthNumber - 1]} {year}. Titik hitam menandai tanggal acara yang kamu simpan.
              </p>
            </div>
            <div className="pick">
              <h1 className="pick-title">Tersimpan</h1>
              <p className="pick-desc">
                {savedEvents.length > 0
                  ? `${savedEvents.length} acara, disimpan di peramban ini saja. Lepas yang jadwalnya berubah; ada 8 detik untuk membatalkan.`
                  : "Belum ada acara. Simpan dari daftar agenda, dan acaranya muncul di sini."}
              </p>
              <div className="pick-actions">
                <Link className="btn" href="/">
                  Cari acara
                </Link>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="shell section" aria-label="Daftar acara tersimpan">
        {savedEvents.length > 0 ? (
          <>
            <div className="section-head">
              <h2 className="section-title" id="saved-title">
                Daftar acara
              </h2>
              <div className="section-aside">
                <span>{savedEvents.length} acara</span>
              </div>
            </div>
            <AgendaList events={savedEvents} />
          </>
        ) : (
          <p className="empty-note">
            Tombol simpan ada di tiap baris agenda dan di halaman acara. Yang kamu simpan tetap ada di peramban ini,
            jadi aman ditutup.
          </p>
        )}
      </section>
    </>
  );
}
