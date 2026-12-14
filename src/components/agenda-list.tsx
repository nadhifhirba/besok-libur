"use client";

import Link from "next/link";

import { IconBookmark, IconBookmarkFilled } from "@/components/icons";
import { useEventStore } from "@/lib/store";
import { isPast, useNow } from "@/lib/today";
import {
  formatCategory,
  formatDayNumeral,
  formatEventTime,
  formatMonthYear,
  formatPrice,
  shortPlace,
} from "@/lib/event-utils";
import type { EventItem } from "@/lib/seed";

export function SaveButton({
  id,
  title,
  withLabel = false,
  primary = false,
  past = false,
}: {
  id: string;
  title: string;
  withLabel?: boolean;
  primary?: boolean;
  past?: boolean;
}) {
  const saved = useEventStore((state) => state.saved.includes(id));
  const toggleSave = useEventStore((state) => state.toggleSave);
  const locked = past && !saved;

  if (withLabel) {
    return (
      <button
        type="button"
        className={`${primary ? "btn" : "btn btn-line"} btn-save`}
        aria-pressed={saved}
        disabled={locked}
        onClick={() => toggleSave(id)}
      >
        {saved ? <IconBookmarkFilled className="btn-icon" /> : <IconBookmark className="btn-icon" />}
        {locked ? "Sudah lewat" : saved ? "Tersimpan" : "Simpan"}
      </button>
    );
  }

  return (
    <button
      type="button"
      className="save"
      aria-pressed={saved}
      disabled={locked}
      aria-label={locked ? `${title} sudah lewat` : saved ? `Hapus ${title} dari tersimpan` : `Simpan ${title}`}
      title={locked ? "Acara sudah lewat" : saved ? "Hapus dari tersimpan" : "Simpan acara"}
      onClick={() => toggleSave(id)}
    >
      {saved ? <IconBookmarkFilled /> : <IconBookmark />}
    </button>
  );
}

function AgendaRow({ event, past }: { event: EventItem; past: boolean }) {
  return (
    <li className="agenda-item" data-past={past}>
      <div className="row">
        <span className="row-date">
          <span className="row-day">{formatDayNumeral(event.date)}</span>
          <span className="row-month">{formatMonthYear(event.date).split(" ")[0].slice(0, 3)}</span>
        </span>
        <div className="row-main">
          <h3 className="row-title">
            <Link href={`/event/${event.id}`}>{event.title}</Link>
          </h3>
          <p className="row-meta">
            <span>{formatEventTime(event.time)}</span>
            <span>{shortPlace(event.location)}</span>
            <span>{formatCategory(event.category)}</span>
            {past ? <span className="row-past">Sudah lewat</span> : null}
          </p>
        </div>
        <span className="row-price">{formatPrice(event.price)}</span>
        <SaveButton id={event.id} title={event.title} past={past} />
      </div>
    </li>
  );
}

export function AgendaList({ events }: { events: EventItem[] }) {
  const now = useNow();
  const upcoming = events.filter((event) => !isPast(event, now));
  const past = events.filter((event) => isPast(event, now));

  return (
    <>
      {upcoming.length > 0 ? (
        <ul className="agenda">
          {upcoming.map((event) => (
            <AgendaRow key={event.id} event={event} past={false} />
          ))}
        </ul>
      ) : null}
      {past.length > 0 ? (
        <details className="past-fold" open={upcoming.length === 0}>
          <summary className="past-fold-head">
            <span>Sudah lewat ({past.length})</span>
          </summary>
          <ul className="agenda">
            {past.map((event) => (
              <AgendaRow key={event.id} event={event} past />
            ))}
          </ul>
        </details>
      ) : null}
    </>
  );
}
