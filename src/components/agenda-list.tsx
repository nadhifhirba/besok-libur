"use client";

import Link from "next/link";

import { IconBookmark, IconBookmarkFilled } from "@/components/icons";
import { useEventStore } from "@/lib/store";
import {
  formatCategory,
  formatDayNumeral,
  formatEventTime,
  formatMonthYear,
  formatPrice,
  shortPlace,
} from "@/lib/event-utils";
import type { EventItem } from "@/lib/seed";

export function SaveButton({ id, title, withLabel = false }: { id: string; title: string; withLabel?: boolean }) {
  const saved = useEventStore((state) => state.saved.includes(id));
  const toggleSave = useEventStore((state) => state.toggleSave);

  if (withLabel) {
    return (
      <button type="button" className="btn btn-line" aria-pressed={saved} onClick={() => toggleSave(id)}>
        {saved ? <IconBookmarkFilled className="btn-icon" /> : <IconBookmark className="btn-icon" />}
        {saved ? "Tersimpan" : "Simpan"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="save"
      aria-pressed={saved}
      aria-label={saved ? `Hapus ${title} dari tersimpan` : `Simpan ${title}`}
      title={saved ? "Hapus dari tersimpan" : "Simpan acara"}
      onClick={() => toggleSave(id)}
    >
      {saved ? <IconBookmarkFilled /> : <IconBookmark />}
    </button>
  );
}

export function AgendaList({ events }: { events: EventItem[] }) {
  return (
    <ul className="agenda">
      {events.map((event) => (
        <li {...{ key: event.id }} className="agenda-item">
          <div className="row">
            <span className="row-date">
              <span className="row-day">{formatDayNumeral(event.date)}</span>
              <span className="row-month">{formatMonthYear(event.date).split(" ")[0]}</span>
            </span>
            <div className="row-main">
              <h3 className="row-title">
                <Link href={`/event/${event.id}`}>{event.title}</Link>
              </h3>
              <p className="row-meta">
                <span>{formatEventTime(event.time)}</span>
                <span>{shortPlace(event.location)}</span>
                <span>{formatCategory(event.category)}</span>
              </p>
            </div>
            <div className="row-side">
              <span className="row-price">{formatPrice(event.price)}</span>
              <SaveButton id={event.id} title={event.title} />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
