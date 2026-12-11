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

export function upcomingFirst<T extends Pick<EventItem, "date" | "time">>(items: T[], today: string) {
  const sorted = sortBySoonest(items);
  const upcoming = sorted.filter((item) => item.date >= today);
  const past = sorted.filter((item) => item.date < today).reverse();
  return [...upcoming, ...past];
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

export function buildWhatsAppShareText(event: EventItem) {
  return [
    `Cek acara ini: ${event.title}`,
    `${formatEventDate(event.date)}, ${formatEventTime(event.time)}`,
    event.location,
    event.link,
  ].join("\n");
}
