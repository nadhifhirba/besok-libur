import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";

import type { EventItem } from "@/lib/seed";
import { formatDayNumeral, formatEventTime, formatLongDate, formatWeekday, shortTitle } from "@/lib/event-utils";
import { holidays, pasaran, weekdayIndex } from "@/lib/holidays";
import { isPast } from "@/lib/today";

type TearStripProps = { title: string; sub?: string; heading?: boolean; id?: string; children?: ReactNode };

export function TearStrip({ title, sub, heading = true, id, children }: TearStripProps) {
  const Title = heading ? "h2" : "p";
  return (
    <div className="tear">
      <Title className="tear-month" id={id}>
        {title}
        {sub ? <span className="tear-year">{sub}</span> : null}
      </Title>
      {children}
    </div>
  );
}

export function DateBlock({ date, note }: { date: string; note?: string }) {
  const holiday = holidays[date];
  return (
    <div className="date-block">
      <span className="cal-day" data-holiday={Boolean(holiday) || weekdayIndex(date) === 0}>
        {formatDayNumeral(date)}
      </span>
      <div className="cal-when">
        <span className="cal-weekday">{formatWeekday(date)}</span>
        <span className="cal-pasaran">{pasaran(date)}</span>
        {holiday ? <span className="cal-holiday">{holiday.name}</span> : null}
        {note ? <span className="cal-note">{note}</span> : null}
      </div>
      <p className="sr-only">{formatLongDate(date)}</p>
    </div>
  );
}

type MonthGridProps = {
  cells: Array<string | null>;
  byDate: Map<string, EventItem[]>;
  selected: string | null;
  today: string;
  now?: string;
  label: string;
  mini?: boolean;
  plan?: { start: string; end: string; leave: string[] } | null;
  onSelect?: (date: string) => void;
  linkFor?: (date: string) => string | null;
};

const weekdayHeads = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function MonthGrid({
  cells,
  byDate,
  selected,
  today,
  now,
  label,
  mini = false,
  plan = null,
  onSelect,
  linkFor,
}: MonthGridProps) {
  return (
    <div className="month" data-mini={mini} role="group" aria-label={label}>
      <div className="month-head" aria-hidden="true">
        {weekdayHeads.map((name) => (
          <span key={name} data-sunday={name === "Min"}>
            {name}
          </span>
        ))}
      </div>
      <div className="month-grid">
        {cells.map((date, index) => {
          if (!date) return <span key={`blank-${index}`} className="day day-blank" aria-hidden="true" />;

          const holiday = holidays[date];
          const index7 = weekdayIndex(date);
          const events = byDate.get(date) ?? [];
          const leave = Boolean(plan?.leave.includes(date));
          const room = Math.max(1, 2 - (holiday ? 1 : 0) - (leave ? 1 : 0));
          const shown = events.length > room ? events.slice(0, Math.max(1, room - 1)) : events;
          const hidden = events.length - shown.length;
          const inPlan = Boolean(plan && date >= plan.start && date <= plan.end);
          const common = {
            className: "day",
            "data-weekend": index7 === 0 || index7 === 6,
            "data-holiday": Boolean(holiday),
            "data-sunday": index7 === 0,
            "data-today": date === today,
            "data-past": date < today,
            style: date < today ? ({ "--i": index } as CSSProperties) : undefined,
            "data-selected": selected === date,
            "data-plan": inPlan ? (leave ? "cuti" : "libur") : undefined,
          };
          const content = (
            <>
              <span className="day-top">
                <span className="day-num">{formatDayNumeral(date)}</span>
                <span className="day-pas">{pasaran(date)}</span>
              </span>
              {holiday ? <span className="day-note">{holiday.name}</span> : null}
              {leave ? <span className="day-note day-note--cuti">Ambil cuti</span> : null}
              {shown.map((event) => (
                <span key={event.id} className="day-ev" title={event.title} data-past={now ? isPast(event, now) : undefined}>
                  <span className="day-ev-time">{formatEventTime(event.time).replace(" WIB", "")}</span>
                  <span className="day-ev-name">{shortTitle(event.title, 32)}</span>
                </span>
              ))}
              {hidden > 0 ? <span className="day-more">+{hidden} acara</span> : null}
              {events.length > 0 ? (
                <span className="day-count" aria-hidden="true">
                  {events.length} acara
                </span>
              ) : null}
              {events.length > 0 ? (
                <span className="day-dots" aria-hidden="true">
                  {events.slice(0, 3).map((event) => (
                    <i key={event.id} data-past={now ? isPast(event, now) : date < today} />
                  ))}
                </span>
              ) : null}
            </>
          );
          const aria = `${formatLongDate(date)}${holiday ? `, ${holiday.name}` : ""}${leave ? ", ambil cuti" : ""}, ${events.length} acara`;

          const href = linkFor?.(date) ?? null;
          if (href) {
            const names = events.map((event) => event.title).join(", ");
            return (
              <Link key={date} href={href} {...common} aria-label={`${formatLongDate(date)}, buka ${names}`}>
                {content}
              </Link>
            );
          }

          if (!onSelect) {
            return (
              <div key={date} {...common} role="img" aria-label={aria}>
                {content}
              </div>
            );
          }

          return (
            <button
              key={date}
              type="button"
              {...common}
              aria-pressed={selected === date}
              aria-label={aria}
              onClick={() => onSelect(date)}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}
