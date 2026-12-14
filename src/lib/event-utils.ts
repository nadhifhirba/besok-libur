import type { EventCategory, EventItem } from "./seed";

export const categoryLabels: Record<EventCategory, string> = {
  music: "Musik",
  food: "Kuliner",
  art: "Seni",
  sports: "Olahraga",
  family: "Keluarga",
  nightlife: "Hiburan malam",
};

export const categoryPills: Array<{ key: EventCategory | "all"; label: string }> = [
  { key: "all", label: "Semua" },
  { key: "music", label: "Musik" },
  { key: "food", label: "Kuliner" },
  { key: "art", label: "Seni" },
  { key: "sports", label: "Olahraga" },
  { key: "family", label: "Keluarga" },
  { key: "nightlife", label: "Hiburan malam" },
];

export const monthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const shortMonths = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const weekdayNames = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function parseDate(date: string) {
  return new Date(`${date}T00:00:00`);
}

export function formatEventDate(date: string) {
  return dateFormatter.format(parseDate(date));
}

export function formatEventDateBadge(date: string) {
  const day = parseDate(date);
  return `${String(day.getDate()).padStart(2, "0")} ${shortMonths[day.getMonth()]}`;
}

export function formatDayNumeral(date: string) {
  return String(parseDate(date).getDate());
}

export function formatMonthYear(date: string) {
  const day = parseDate(date);
  return `${monthNames[day.getMonth()]} ${day.getFullYear()}`;
}

export function formatWeekday(date: string) {
  return weekdayNames[parseDate(date).getDay()];
}

export function formatLongDate(date: string) {
  const day = parseDate(date);
  return `${weekdayNames[day.getDay()]}, ${day.getDate()} ${monthNames[day.getMonth()]} ${day.getFullYear()}`;
}

export function formatEventTime(time: string) {
  return `${time.replace(":", ".")} WIB`;
}

export function formatPrice(price: string) {
  return price.trim().toLowerCase() === "gratis" ? "Gratis" : price;
}

export function formatCategory(category: EventCategory) {
  return categoryLabels[category];
}

const trailingWords = new Set(["di", "dan", "ke", "dari", "untuk", "bersama", "&"]);

/** First words of a title that fit a calendar cell, without a dangling joiner at the end. */
export function shortTitle(title: string, max = 16) {
  const head = title.split(/\s+di\s+/i)[0];
  if (head.length <= max) return head;
  const words = head.split(/\s+/);
  const kept: string[] = [];
  for (const word of words) {
    if ([...kept, word].join(" ").length > max && kept.length > 0) break;
    kept.push(word);
  }
  while (kept.length > 1 && (trailingWords.has(kept[kept.length - 1].toLowerCase()) || kept[kept.length - 1].length < 3)) kept.pop();
  return kept.join(" ");
}

export function shortPlace(location: string) {
  return location.split(",").slice(0, 2).join(",");
}

export function sortBySoonest<T extends Pick<EventItem, "date" | "time">>(items: T[]) {
  return [...items].sort(
    (a, b) =>
      new Date(`${a.date}T${a.time}:00`).getTime() -
      new Date(`${b.date}T${b.time}:00`).getTime(),
  );
}

/** Monday-first calendar cells for one month, `null` where the grid starts before day one. */
export function buildMonthCells(year: number, monthIndex: number): Array<string | null> {
  const first = new Date(year, monthIndex, 1);
  const offset = (first.getDay() + 6) % 7;
  const total = new Date(year, monthIndex + 1, 0).getDate();
  const cells: Array<string | null> = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= total; day += 1) {
    const iso = `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push(iso);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function buildWhatsAppShareText(event: EventItem, pageUrl: string) {
  return [
    event.title,
    `${formatEventDate(event.date)}, ${formatEventTime(event.time)}`,
    event.location,
    pageUrl,
  ].join("\n");
}
