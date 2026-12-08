"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { AgendaList, SaveButton } from "@/components/agenda-list";
import { DateBlock, MonthGrid, SheetHead, TornEdge } from "@/components/sheet";
import { useEventStore } from "@/lib/store";
import {
  buildMonthCells,
  categoryPills,
  formatCategory,
  formatDayNumeral,
  formatEventTime,
  formatMonthYear,
  formatPrice,
  shortPlace,
  sortBySoonest,
} from "@/lib/event-utils";
import type { EventCategory } from "@/lib/seed";

export default function HomePage() {
  const events = useEventStore((state) => state.events);
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [digestNote, setDigestNote] = useState("");

  const sorted = useMemo(() => sortBySoonest(events), [events]);
  const pool = useMemo(
    () => (category === "all" ? sorted : sorted.filter((event) => event.category === category)),
    [sorted, category],
  );
  const list = useMemo(
    () => (pickedDate ? pool.filter((event) => event.date === pickedDate) : pool),
    [pool, pickedDate],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const event of pool) map.set(event.date, (map.get(event.date) ?? 0) + 1);
    return map;
  }, [pool]);

  const anchor = sorted[0]?.date ?? null;
  const days = useMemo(() => {
    if (!anchor) return [];
    const start = new Date(`${anchor}T00:00:00`);
    return buildMonthCells(start.getFullYear(), start.getMonth());
  }, [anchor]);

  const heroDate = pickedDate ?? list[0]?.date ?? null;
  const heroEvent = heroDate ? (list.find((event) => event.date === heroDate) ?? null) : null;
  const dayCount = heroDate ? (counts.get(heroDate) ?? 0) : 0;

  const monthLabel = anchor ? formatMonthYear(anchor) : "";
  const listLabel = pickedDate
    ? `Acara ${formatDayNumeral(pickedDate)} ${formatMonthYear(pickedDate).split(" ")[0]}`
    : monthLabel
      ? `Acara bulan ${monthLabel.split(" ")[0]}`
      : "Acara";

  function handleDigestSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim()) return;
    window.localStorage.setItem("besok-libur-digest", email.trim());
    setDigestNote("Email tersimpan di peramban ini. Pengiriman belum tersambung.");
    setEmail("");
  }

  return (
    <>
      <section className="wall">
        <div className="shell">
          <article className="sheet rise">
            <div className="binding" aria-hidden="true" />
            <SheetHead left={heroDate ? formatMonthYear(heroDate) : monthLabel} right="Jakarta" />

            <div className="sheet-body">
              {heroDate ? (
                <DateBlock date={heroDate} meta={`${dayCount} acara`} />
              ) : (
                <div className="date-block">
                  <span className="cal-day">0</span>
                  <div className="cal-when">
                    <span className="cal-weekday">Belum ada acara</span>
                  </div>
                </div>
              )}

              <div className="pick">
                {heroEvent ? (
                  <>
                    <h1 className="pick-title">{heroEvent.title}</h1>
                    <p className="pick-desc">{heroEvent.description}</p>
                    <dl className="facts">
                      <div>
                        <dt>Jam</dt>
                        <dd>{formatEventTime(heroEvent.time)}</dd>
                      </div>
                      <div>
                        <dt>Harga</dt>
                        <dd>{formatPrice(heroEvent.price)}</dd>
                      </div>
                      <div>
                        <dt>Tempat</dt>
                        <dd>{shortPlace(heroEvent.location)}</dd>
                      </div>
                    </dl>
                    <div className="pick-actions">
                      <Link className="btn" href={`/event/${heroEvent.id}`}>
                        Lihat acara
                      </Link>
                      <SaveButton id={heroEvent.id} title={heroEvent.title} withLabel />
                    </div>
                  </>
                ) : (
                  <>
                    <h1 className="pick-title">Tanggal ini masih kosong</h1>
                    <p className="pick-desc">
                      Belum ada acara {category === "all" ? "" : `${formatCategory(category)} `}yang tercatat di
                      tanggal ini. Pilih tanggal lain di kalender, atau lihat seluruh agenda.
                    </p>
                    <div className="pick-actions">
                      <button type="button" className="btn" onClick={() => setPickedDate(null)}>
                        Lihat semua acara
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="sheet-foot">
              <MonthGrid
                days={days}
                counts={counts}
                selected={pickedDate}
                label={`Kalender ${monthLabel}`}
                onSelect={(date) => setPickedDate((current) => (current === date ? null : date))}
              />
            </div>

            <TornEdge />
          </article>
        </div>
      </section>

      <section className="shell section" aria-labelledby="agenda-title">
        <div className="section-head">
          <h2 className="section-title" id="agenda-title">
            {listLabel}
          </h2>
          <div className="section-aside">
            <span>{list.length} acara</span>
            {pickedDate ? (
              <button type="button" className="btn-text" onClick={() => setPickedDate(null)}>
                Semua tanggal
              </button>
            ) : null}
          </div>
        </div>

        <div className="filters" role="group" aria-label="Saring kategori">
          {categoryPills.map((pill) => (
            <button
              {...{ key: pill.key }}
              type="button"
              className="filter"
              aria-pressed={category === pill.key}
              onClick={() => setCategory(pill.key)}
            >
              {pill.label}
            </button>
          ))}
        </div>

        {list.length > 0 ? (
          <AgendaList events={list} />
        ) : (
          <div className="empty">
            <p>
              Belum ada acara {category === "all" ? "" : `${formatCategory(category)} `}di tanggal yang dipilih.
              Coba tanggal lain atau tampilkan seluruh agenda bulan ini.
            </p>
            <button type="button" className="btn btn-line" onClick={() => setPickedDate(null)}>
              Tampilkan semua tanggal
            </button>
          </div>
        )}
      </section>

      <section className="band" aria-labelledby="digest-title">
        <div className="shell band-grid">
          <div>
            <h2 id="digest-title">Rangkuman tiap Jumat</h2>
            <p>Satu email berisi acara akhir pekan Jakarta. Tanpa spam, tanpa algoritma.</p>
          </div>
          <form className="digest-form" onSubmit={handleDigestSubmit}>
            <label htmlFor="digest-email">Alamat email</label>
            <div className="digest-row">
              <input
                id="digest-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="nama@email.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-describedby="digest-note"
                className="field"
              />
              <button type="submit" className="btn btn-invert">
                Kirim
              </button>
            </div>
            <p id="digest-note" role="status" aria-live="polite" className="band-note">
              {digestNote || "Belum ada rangkuman yang dikirim."}
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
