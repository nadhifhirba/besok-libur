import { formatDayNumeral, formatLongDate, formatWeekday } from "@/lib/event-utils";

const TEAR_PATH = (() => {
  let d = "M0 0";
  let x = 0;
  let i = 0;
  while (x < 1200) {
    const width = 15 + ((i * 13) % 9);
    const next = Math.min(1200, x + width);
    const depth = 3 + ((i * 7) % 9);
    d += ` L${next} ${depth} L${Math.min(1200, next + width * 0.6)} 0`;
    x = Math.min(1200, next + width * 0.6);
    i += 1;
  }
  return `${d} L1200 0 L0 0 Z`;
})();

export function TornEdge() {
  return (
    <svg className="sheet-tear" viewBox="0 0 1200 12" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d={TEAR_PATH} fill="currentColor" />
    </svg>
  );
}

export function DateBlock({ date, meta }: { date: string; meta: string }) {
  return (
    <div className="date-block">
      <span className="cal-day">{formatDayNumeral(date)}</span>
      <div className="cal-when">
        <span className="cal-weekday">{formatWeekday(date)}</span>
        <span className="cal-count">{meta}</span>
      </div>
      <p className="sr-only">{formatLongDate(date)}</p>
    </div>
  );
}

export function MonthGrid({
  days,
  counts,
  selected,
  label,
  onSelect,
}: {
  days: Array<string | null>;
  counts: Map<string, number>;
  selected: string | null;
  label: string;
  onSelect: (date: string) => void;
}) {
  return (
    <div className="month" role="group" aria-label={label}>
      <div className="month-head" aria-hidden="true">
        <span>S</span>
        <span>S</span>
        <span>R</span>
        <span>K</span>
        <span>J</span>
        <span>S</span>
        <span>M</span>
      </div>
      <div className="month-grid">
        {days.map((date, index) =>
          date ? (
            <button
              {...{ key: date }}
              type="button"
              className="day"
              data-has={counts.has(date)}
              aria-pressed={selected === date}
              aria-label={`${formatLongDate(date)}, ${counts.get(date) ?? 0} acara`}
              onClick={() => onSelect(date)}
            >
              {formatDayNumeral(date)}
            </button>
          ) : (
            <span {...{ key: `blank-${index}` }} className="day day-blank" aria-hidden="true" />
          ),
        )}
      </div>
    </div>
  );
}

export function SheetHead({ left, right }: { left: string; right: string }) {
  return (
    <div className="sheet-head">
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}
