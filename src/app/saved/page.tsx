"use client";

import Link from "next/link";

import { AgendaList } from "@/components/agenda-list";
import { SheetHead, TornEdge } from "@/components/sheet";
import { useEventStore } from "@/lib/store";
import { sortBySoonest } from "@/lib/event-utils";

export default function SavedPage() {
  const events = useEventStore((state) => state.events);
  const savedIds = useEventStore((state) => state.saved);
  const savedEvents = sortBySoonest(events.filter((event) => savedIds.includes(event.id)));

  return (
    <>
      <section className="wall">
        <div className="shell">
          <article className="sheet rise">
            <div className="binding" aria-hidden="true" />
            <SheetHead left="Tersimpan" right="Di peramban ini" />

            <div className="sheet-body">
              <div className="date-block">
                <span className="cal-day">{savedEvents.length}</span>
                <div className="cal-when">
                  <span className="cal-weekday">acara</span>
                  <span className="cal-count">tersimpan</span>
                </div>
              </div>

              <div className="pick">
                <h1 className="pick-title">Acara yang kamu simpan</h1>
                <p className="pick-desc">
                  Buka lagi nanti, bagikan ke teman, atau hapus kalau jadwalnya ternyata berubah.
                </p>
                <div className="pick-actions">
                  <Link className="btn" href="/">
                    Cari acara lain
                  </Link>
                </div>
              </div>
            </div>

            <TornEdge />
          </article>
        </div>
      </section>

      <section className="shell section" aria-labelledby="saved-title">
        {savedEvents.length > 0 ? (
          <>
            <div className="section-head">
              <h2 className="section-title" id="saved-title">
                Daftar tersimpan
              </h2>
              <div className="section-aside">
                <span>{savedEvents.length} acara</span>
              </div>
            </div>
            <AgendaList events={savedEvents} />
          </>
        ) : (
          <div className="empty">
            <h2 className="section-title">Belum ada yang disimpan</h2>
            <p>
              Tombol simpan ada di tiap baris agenda dan di halaman acara. Yang kamu simpan tetap ada di
              peramban ini, jadi aman ditutup.
            </p>
            <Link className="btn" href="/">
              Lihat agenda
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
