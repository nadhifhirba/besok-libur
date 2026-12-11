export type Holiday = { name: string; kind: "merah" | "cuti" };

export const holidays: Record<string, Holiday> = {
  "2026-12-24": { name: "Cuti bersama Natal", kind: "cuti" },
  "2026-12-25": { name: "Hari Raya Natal", kind: "merah" },
  "2027-01-01": { name: "Tahun Baru Masehi", kind: "merah" },
};

const pasaranNames = ["Legi", "Pahing", "Pon", "Wage", "Kliwon"];

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function utcDays(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return Math.floor(Date.UTC(year, month - 1, day) / 86400000);
}

export function addDays(iso: string, amount: number) {
  const date = new Date((utcDays(iso) + amount) * 86400000);
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
}

export function daysBetween(from: string, to: string) {
  return utcDays(to) - utcDays(from);
}

export function weekdayIndex(iso: string) {
  return new Date(utcDays(iso) * 86400000).getUTCDay();
}

/** 1 Januari 1970 jatuh pada Kamis Wage; siklus pasaran lima hari. */
export function pasaran(iso: string) {
  return pasaranNames[(((utcDays(iso) + 3) % 5) + 5) % 5];
}

export function offInfo(iso: string): { off: boolean; reason: string | null } {
  const holiday = holidays[iso];
  if (holiday) return { off: true, reason: holiday.name };
  const index = weekdayIndex(iso);
  if (index === 0) return { off: true, reason: "Hari Minggu" };
  if (index === 6) return { off: true, reason: "Akhir pekan" };
  return { off: false, reason: null };
}

export function offRun(iso: string) {
  let start = iso;
  let end = iso;
  for (let step = 0; step < 14 && offInfo(addDays(start, -1)).off; step += 1) start = addDays(start, -1);
  for (let step = 0; step < 14 && offInfo(addDays(end, 1)).off; step += 1) end = addDays(end, 1);
  return { start, end, length: daysBetween(start, end) + 1 };
}

export function nextOffDay(fromInclusive: string) {
  for (let step = 0; step < 400; step += 1) {
    const date = addDays(fromInclusive, step);
    if (offInfo(date).off) return date;
  }
  return null;
}

export function nextHoliday(after: string) {
  const dates = Object.keys(holidays).sort();
  return dates.find((date) => date > after) ?? null;
}

export type LeaveBridge = { leave: string[]; start: string; end: string; length: number };

function workdaysBeside(from: string, step: 1 | -1, limit: number) {
  const days: string[] = [];
  let cursor = addDays(from, step);
  while (days.length < limit && !offInfo(cursor).off) {
    days.push(cursor);
    cursor = addDays(cursor, step);
  }
  return days;
}

function spanOf(leave: string[]): LeaveBridge {
  const sorted = [...leave].sort();
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const start = offInfo(addDays(first, -1)).off ? offRun(addDays(first, -1)).start : first;
  const end = offInfo(addDays(last, 1)).off ? offRun(addDays(last, 1)).end : last;
  return { leave: sorted, start, end, length: daysBetween(start, end) + 1 };
}

export function leaveBridges(today: string, maxLeave = 4) {
  const options: LeaveBridge[] = [];
  for (const date of Object.keys(holidays).sort()) {
    if (date <= today) continue;
    const run = offRun(date);
    for (const side of [workdaysBeside(run.start, -1, maxLeave), workdaysBeside(run.end, 1, maxLeave)]) {
      for (let take = 1; take <= side.length; take += 1) {
        const leave = side.slice(0, take);
        if (leave.some((day) => day <= today)) continue;
        options.push(spanOf(leave));
      }
    }
  }

  const best = new Map<number, LeaveBridge>();
  for (const option of options) {
    const held = best.get(option.leave.length);
    if (!held || option.length > held.length || (option.length === held.length && option.start < held.start)) {
      best.set(option.leave.length, option);
    }
  }

  const picked: LeaveBridge[] = [];
  for (const count of [...best.keys()].sort((a, b) => a - b)) {
    const option = best.get(count)!;
    const last = picked[picked.length - 1];
    if (!last || option.length - last.length > count - last.leave.length) picked.push(option);
  }
  return picked.slice(0, 3);
}
