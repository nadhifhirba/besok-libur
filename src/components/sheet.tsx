import type { ReactNode } from "react";

import type { EventItem } from "@/lib/seed";
import { formatDayNumeral, formatEventTime, formatLongDate, formatWeekday } from "@/lib/event-utils";
import { holidays, pasaran, weekdayIndex } from "@/lib/holidays";

export function TearStrip({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="tear">
      <h2 className="tear-month">
        {title}
        {sub ? <span className="tear-year">{sub}</span> : null}
      </h2>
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
  label: string;
  mini?: boolean;
  onSelect?: (date: string) => void;
};

const weekdayHeads = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

export function MonthGrid({ cells, byDate, selected, today, label, mini = false, onSelect }: MonthGridProps) {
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
          const common = {
            className: "day",
            "data-weekend": index7 === 0 || index7 === 6,
            "data-holiday": Boolean(holiday),
            "data-sunday": index7 === 0,
            "data-today": date === today,
            "data-selected": selected === date,
          };
          const content = (
            <>
              <span className="day-top">
                <span className="day-num">{formatDayNumeral(date)}</span>
                <span className="day-pas">{pasaran(date)}</span>
              </span>
              {holiday ? <span className="day-note">{holiday.name}</span> : null}
              {events.slice(0, 2).map((event) => (
                <span key={event.id} className="day-ev">
                  <span className="day-ev-time">{formatEventTime(event.time).replace(" WIB", "")}</span>
                  {event.title}
                </span>
              ))}
              {events.length > 2 ? <span className="day-more">+{events.length - 2} lagi</span> : null}
              {events.length > 0 ? (
                <span className="day-dots" aria-hidden="true">
                  {events.slice(0, 3).map((event) => (
                    <i key={event.id} />
                  ))}
                </span>
              ) : null}
            </>
          );
          const aria = `${formatLongDate(date)}${holiday ? `, ${holiday.name}` : ""}, ${events.length} acara`;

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
