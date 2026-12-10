"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { AgendaList } from "@/components/agenda-list";
import { MonthGrid, TearStrip } from "@/components/sheet";
import { useEventStore } from "@/lib/store";
import { useToday } from "@/lib/today";
import {
  addDays,
  daysBetween,
  holidays,
  nextHoliday,
  nextOffDay,
  offInfo,
  offRun,
  pasaran,
} from "@/lib/holidays";
import {
  buildMonthCells,
  categoryPills,
  formatCategory,
  formatDayNumeral,
  formatLongDate,
  formatWeekday,
  monthNames,
  sortBySoonest,
} from "@/lib/event-utils";
import type { EventCategory, EventItem } from "@/lib/seed";

function monthLabelOf(key: string) {
  const [year, month] = key.split("-").map(Number);
  return { name: monthNames[month - 1], year };
}

export default function HomePage() {
  const events = useEventStore((state) => state.events);
  const today = useToday();
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [monthPick, setMonthPick] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [digestNote, setDigestNote] = useState("");
  const [emailTouched, setEmailTouched] = useState(false);
  const emailTrim = email.trim();
  const emailError = !emailTrim
    ? "Isi alamat email dulu."
    : emailTrim.length > 120
      ? "Alamat email terlalu panjang, maksimal 120 karakter."
      : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrim)
        ? "Format email belum benar, contoh nama@email.com."
        : "";

  const months = useMemo(() => [...new Set(events.map((event) => event.date.slice(0, 7)))].sort(), [events]);
  const fallbackMonth = months.includes(today.slice(0, 7)) ? today.slice(0, 7) : (months[0] ?? today.slice(0, 7));
  const month = monthPick && months.includes(monthPick) ? monthPick : fallbackMonth;
  const monthIndex = months.indexOf(month);
  const [year, monthNumber] = month.split("-").map(Number);
  const cells = useMemo(() => buildMonthCells(year, monthNumber - 1), [year, monthNumber]);

  const sorted = useMemo(() => sortBySoonest(events), [events]);
  const pool = useMemo(
    () => (category === "all" ? sorted : sorted.filter((event) => event.category === category)),
    [sorted, category],
  );
  const monthPool = useMemo(() => pool.filter((event) => event.date.startsWith(month)), [pool, month]);
  const list = pickedDate ? pool.filter((event) => event.date === pickedDate) : monthPool;

  const byDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const event of monthPool) map.set(event.date, [...(map.get(event.date) ?? []), event]);
    return map;
  }, [monthPool]);

  const tomorrow = addDays(today, 1);
  const tomorrowInfo = offInfo(tomorrow);
  const nextOff = nextOffDay(tomorrowInfo.off ? addDays(offRun(tomorrow).end, 1) : tomorrow);
  const nextOffRun = nextOff ? offRun(nextOff) : null;
  const nextRed = nextHoliday(today);
  const nextRedRun = nextRed ? offRun(nextRed) : null;

  const current = monthLabelOf(month);
  const prevLabel = monthIndex > 0 ? monthLabelOf(months[monthIndex - 1]) : null;
  const nextLabel = monthIndex >= 0 && monthIndex < months.length - 1 ? monthLabelOf(months[monthIndex + 1]) : null;

  const listLabel = pickedDate
    ? `Acara ${formatDayNumeral(pickedDate)} ${monthNames[Number(pickedDate.slice(5, 7)) - 1]}`
    : `Acara bulan ${current.name}`;

  function changeMonth(target: string) {
    setMonthPick(target);
    setPickedDate(null);
  }

  function jumpTo(date: string) {
    setMonthPick(date.slice(0, 7));
    setPickedDate(date);
  }

  function handleDigestSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailTouched(true);
    if (emailError) return;
    window.localStorage.setItem("besok-libur-digest", emailTrim);
    setDigestNote("Email tersimpan di peramban ini. Pengiriman belum tersambung.");
    setEmail("");
    setEmailTouched(false);
  }

  const holidayDates = Object.keys(holidays).sort();

  return (
    <>
      <section className="shell answer" aria-labelledby="answer-title">
        <h1 id="answer-title" className="answer-title">
          Besok {formatWeekday(tomorrow)}.
          <span className="answer-verdict">{tomorrowInfo.off ? "Libur." : "Masuk\u00a0kerja."}</span>
        </h1>
        <dl className="answer-facts">
          {tomorrowInfo.off ? (
            <div>
              <dt>Alasannya</dt>
              <dd>{tomorrowInfo.reason}</dd>
            </div>
          ) : null}
          {nextOff && nextOffRun ? (
            <div>
              <dt>Libur berikutnya</dt>
              <dd>
                {formatLongDate(nextOff)}
                {nextOffRun.length > 1 ? `, ${nextOffRun.length}\u00a0hari berturut-turut` : ""}
              </dd>
            </div>
          ) : null}
          {nextRed && nextRedRun ? (
            <div>
              <dt>Tanggal merah berikutnya</dt>
              <dd>
                {holidays[nextRed].name}, {formatLongDate(nextRed)}. {daysBetween(today, nextRed)}&nbsp;hari&nbsp;lagi
                {nextRedRun.length > 1 ? `, libur panjang ${nextRedRun.length}\u00a0hari` : ""}
              </dd>
            </div>
          ) : null}
        </dl>
      </section>

      <section className="shell leaf" aria-labelledby="month-title">
        <TearStrip title={current.name} sub={String(current.year)}>
          <div className="tear-nav">
            <button
              type="button"
              className="tear-btn"
              disabled={!prevLabel}
              aria-label={prevLabel ? `Kembali ke ${prevLabel.name} ${prevLabel.year}` : "Tidak ada bulan sebelumnya"}
              onClick={() => prevLabel && changeMonth(months[monthIndex - 1])}
            >
              <ChevronLeft aria-hidden="true" size={20} />
              {prevLabel ? <span>{prevLabel.name}</span> : null}
            </button>
            <button
              type="button"
              className="tear-btn"
              disabled={!nextLabel}
              aria-label={nextLabel ? `Sobek ke ${nextLabel.name} ${nextLabel.year}` : "Tidak ada bulan berikutnya"}
              onClick={() => nextLabel && changeMonth(months[monthIndex + 1])}
            >
              {nextLabel ? <span>{nextLabel.name}</span> : null}
              <ChevronRight aria-hidden="true" size={20} />
            </button>
          </div>
        </TearStrip>

        <div className="leaf-grid" key={month}>
          <MonthGrid
            cells={cells}
            byDate={byDate}
            selected={pickedDate}
            today={today}
            label={`Kalender ${current.name} ${current.year}`}
            onSelect={(date) => setPickedDate((currentDate) => (currentDate === date ? null : date))}
          />
        </div>

        <p className="day-brief" role="status" aria-live="polite">
          {pickedDate ? (
            <>
              <strong>{formatLongDate(pickedDate)}</strong>
              <span>
                Pasaran {pasaran(pickedDate)}. {offInfo(pickedDate).off ? offInfo(pickedDate).reason : "Hari kerja."}
              </span>
              <button type="button" className="btn-text" onClick={() => setPickedDate(null)}>
                Lepas pilihan
              </button>
            </>
          ) : (
            <span>
              <strong>Hari ini, {formatLongDate(today)}.</strong> Pilih tanggal untuk melihat acaranya. Angka hijau
              adalah pasaran.
            </span>
          )}
        </p>
      </section>

      <section className="shell section split" aria-labelledby="agenda-title">
        <div>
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
                key={pill.key}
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
                Belum ada acara {category === "all" ? "" : `${formatCategory(category)} `}di{" "}
                {pickedDate ? "tanggal yang dipilih" : `bulan ${current.name}`}. Coba tanggal lain atau tampilkan seluruh
                bulan.
              </p>
              <button type="button" className="btn btn-line" onClick={() => setPickedDate(null)}>
                Tampilkan seluruh bulan
              </button>
            </div>
          )}
        </div>

        <aside className="reds" aria-labelledby="reds-title">
          <h2 className="reds-head" id="reds-title">
            Tanggal merah
          </h2>
          <ul>
            {holidayDates.map((date) => {
              const run = offRun(date);
              return (
                <li key={date}>
                  <button type="button" className="reds-row" onClick={() => jumpTo(date)}>
                    <span className="reds-day">{formatDayNumeral(date)}</span>
                    <span className="reds-text">
                      <strong>{holidays[date].name}</strong>
                      <span>
                        {formatWeekday(date)} {pasaran(date)}
                        {run.length > 2 ? `, libur ${run.length} hari` : ""}
                      </span>
                    </span>
                    <span className="reds-month">{monthNames[Number(date.slice(5, 7)) - 1].slice(0, 3)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="reds-foot">Sabtu dan Minggu tidak dicantumkan. Sumber: SKB 3 Menteri tahun 2026.</p>
        </aside>
      </section>

      <section className="band" aria-labelledby="digest-title">
        <div className="shell band-grid">
          <div>
            <h2 id="digest-title">Lembar baru tiap Kamis sore</h2>
            <p>Satu email: libur dan acara akhir pekan Jakarta, supaya Jumat sudah punya rencana.</p>
          </div>
          <form className="digest-form" onSubmit={handleDigestSubmit} noValidate>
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
                onChange={(event) => {
                  setEmail(event.target.value);
                  setEmailTouched(true);
                  setDigestNote("");
                }}
                aria-invalid={emailTouched && Boolean(emailError)}
                aria-describedby="digest-note"
                className="field"
              />
              <button type="submit" className="btn btn-invert" disabled={Boolean(emailError)}>
                Langganan
              </button>
            </div>
            <p
              id="digest-note"
              role="status"
              aria-live="polite"
              className="band-note"
              data-error={emailTouched && Boolean(emailError)}
            >
              {emailTouched && emailError
                ? emailError
                : digestNote || (emailError ? "Tombol Langganan aktif setelah email diisi." : "Siap dikirim.")}
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
