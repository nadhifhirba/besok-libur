"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Mark } from "@/components/logo";
import { AgendaList } from "@/components/agenda-list";
import { MonthGrid, TearStrip } from "@/components/sheet";
import { useEventStore } from "@/lib/store";
import { useNow, useToday } from "@/lib/today";
import {
  addDays,
  daysBetween,
  holidays,
  leaveBridges,
  nextHoliday,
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
import type { LeaveBridge } from "@/lib/holidays";
import type { EventCategory, EventItem } from "@/lib/seed";

function shortDate(date: string) {
  return `${formatDayNumeral(date)} ${monthNames[Number(date.slice(5, 7)) - 1].slice(0, 3)}`;
}

function leaveSpan(leave: string[]) {
  const first = leave[0];
  const last = leave[leave.length - 1];
  return first === last ? `${formatWeekday(first)} ${shortDate(first)}` : `${shortDate(first)} sampai ${shortDate(last)}`;
}

function scrollIntoViewIfBelow(id: string) {
  window.requestAnimationFrame(() => {
    const target = document.getElementById(id);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    if (rect.top >= 0 && rect.top < window.innerHeight - 120) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
}

function monthLabelOf(key: string) {
  const [year, month] = key.split("-").map(Number);
  return { name: monthNames[month - 1], year };
}

export default function HomePage() {
  const events = useEventStore((state) => state.events);
  const today = useToday();
  const now = useNow();
  const [category, setCategory] = useState<EventCategory | "all">("all");
  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [monthPick, setMonthPick] = useState<string | null>(null);
  const [plan, setPlan] = useState<LeaveBridge | null>(null);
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
  const chipsRef = useRef<HTMLDivElement>(null);
  const [chipsEnd, setChipsEnd] = useState(false);

  function readChips() {
    const node = chipsRef.current;
    if (!node) return;
    setChipsEnd(node.scrollWidth - node.clientWidth - node.scrollLeft < 8);
  }

  useEffect(() => {
    readChips();
    window.addEventListener("resize", readChips);
    return () => window.removeEventListener("resize", readChips);
  }, []);

  const byDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const event of monthPool) map.set(event.date, [...(map.get(event.date) ?? []), event]);
    return map;
  }, [monthPool]);

  const tomorrow = addDays(today, 1);
  const tomorrowInfo = offInfo(tomorrow);
  const nextRed = nextHoliday(today);
  const nextRedRun = nextRed ? offRun(nextRed) : null;
  const bridges = useMemo(() => leaveBridges(today), [today]);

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

  function pickDate(date: string) {
    if (pickedDate === date) {
      setPickedDate(null);
      return;
    }
    setPickedDate(date);
    scrollIntoViewIfBelow("agenda-head");
  }

  function jumpTo(date: string) {
    setMonthPick(date.slice(0, 7));
    setPickedDate(date);
    scrollIntoViewIfBelow("agenda-head");
  }

  function goToDate(date: string) {
    setMonthPick(date.slice(0, 7));
    setPickedDate(date);
    scrollIntoViewIfBelow("month-title");
  }

  function showBridge(option: LeaveBridge) {
    if (plan && plan.leave.join() === option.leave.join()) {
      setPlan(null);
      return;
    }
    setPlan(option);
    setMonthPick(option.leave[0].slice(0, 7));
    setPickedDate(null);
    scrollIntoViewIfBelow("month-title");
  }

  function handleDigestSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEmailTouched(true);
    if (emailError) {
      document.getElementById("digest-email")?.focus();
      return;
    }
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
          {nextRed && nextRedRun ? (
            <div>
              <dt>Tanggal merah berikutnya</dt>
              <dd>
                <strong>{holidays[nextRed].name}</strong>, {formatLongDate(nextRed)}.{" "}
                {daysBetween(today, nextRed) === 1 ? "Besok" : `${daysBetween(today, nextRed)}\u00a0hari\u00a0lagi`}
                {nextRedRun.length > 2 ? `, libur panjang ${nextRedRun.length}\u00a0hari` : ""}.
              </dd>
            </div>
          ) : null}
        </dl>
        {nextRed ? (
          <p className="answer-go">
            <button type="button" className="btn btn-go" onClick={() => goToDate(nextRed)}>
              Lihat {holidays[nextRed].name} di kalender
            </button>
            <span>Ketuk tanggal mana pun untuk melihat acaranya.</span>
          </p>
        ) : null}
        <picture className="answer-art">
          <source media="(max-width: 1080px)" srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==" />
          <img
            src="/hero-1600.webp"
            srcSet="/hero-800.webp 800w, /hero-1600.webp 1600w"
            sizes="(min-width: 1081px) 50vw, 1px"
            width={1600}
            height={900}
            alt="Lembar kalender dengan tiga tanggal dihitamkan berderet dan sebuah koper di depannya."
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      </section>

      <section className="shell leaf" aria-labelledby="month-title">
        <TearStrip id="month-title" title={current.name} sub={String(current.year)}>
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

        <p className="day-brief" role="status" aria-live="polite">
          {plan && !pickedDate ? (
            <>
              <strong>
                Cuti {plan.leave.length} hari, libur {plan.length} hari
              </strong>
              <span>
                Ambil cuti {leaveSpan(plan.leave)}. Libur berturut-turut dari {formatWeekday(plan.start)}{" "}
                {shortDate(plan.start)} sampai {formatWeekday(plan.end)} {shortDate(plan.end)}.
              </span>
              <button type="button" className="btn-text" onClick={() => setPlan(null)}>
                Lepas rencana
              </button>
            </>
          ) : (
            <span>
              <strong>Hari ini, {formatLongDate(today)}.</strong>{" "}
              {pickedDate
                ? "Ketuk tanggal yang sama untuk melepas pilihan."
                : "Pilih tanggal untuk melihat acaranya. Legi, Pahing, Pon, Wage dan Kliwon adalah pasaran."}
            </span>
          )}
        </p>

        <div className="leaf-grid" key={month}>
          <MonthGrid
            cells={cells}
            byDate={byDate}
            selected={pickedDate}
            today={today}
            now={now}
            label={`Kalender ${current.name} ${current.year}`}
            plan={plan}
            onSelect={pickDate}
          />
        </div>

      </section>

      <section className="shell section split" aria-labelledby="agenda-title">
        <div className="agenda-col">
          <div className="section-head" id="agenda-head" data-picked={Boolean(pickedDate)}>
            <h2 className="section-title" id="agenda-title">
              {listLabel}
            </h2>
            <div className="section-aside">
              <span>{list.length} acara</span>
              {pickedDate ? (
                <button type="button" className="btn-text" onClick={() => setPickedDate(null)}>
                  Lepas pilihan
                </button>
              ) : null}
            </div>
            {pickedDate ? (
              <p className="section-status">
                {formatWeekday(pickedDate)} {pasaran(pickedDate)}.{" "}
                {offInfo(pickedDate).off ? offInfo(pickedDate).reason : "Hari kerja."}
              </p>
            ) : null}

          </div>

          <div className="filters-wrap" data-end={chipsEnd}>
          <div className="filters" role="group" aria-label="Saring kategori" ref={chipsRef} onScroll={readChips}>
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
          <span className="filters-more" aria-hidden="true">
            <ChevronRight size={18} />
          </span>
          </div>

          {list.length > 0 ? (
            <AgendaList events={list} />
          ) : (
            <div className="empty">
              <Mark className="empty-mark" />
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
          {bridges.length > 0 ? (
            <div className="bridge" aria-labelledby="bridge-title">
              <h3 className="bridge-head" id="bridge-title">
                Jembatan cuti
              </h3>
              <p className="bridge-lede">Cuti sedikit, libur panjang. Ketuk untuk melihatnya di kalender.</p>
              <ul>
                {bridges.map((option) => (
                  <li key={option.leave.join()}>
                    <button
                      type="button"
                      className="bridge-row"
                      aria-pressed={plan?.leave.join() === option.leave.join()}
                      onClick={() => showBridge(option)}
                    >
                      <span className="bridge-gain">
                        <strong>{option.length}</strong>
                        <span>hari libur</span>
                      </span>
                      <span className="bridge-text">
                        <strong>Cuti {option.leave.length} hari</strong>
                        <span>{leaveSpan(option.leave)}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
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
              <button
                type="submit"
                className="btn btn-invert"
                data-ready={!emailError}
                aria-describedby="digest-note"
              >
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
                : digestNote ||
                  (emailError
                    ? "Tulis alamat email, lalu tekan Langganan."
                    : "Email valid. Tekan Langganan.")}
            </p>
          </form>
        </div>
      </section>
    </>
  );
}
