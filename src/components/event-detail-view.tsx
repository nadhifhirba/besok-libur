"use client";

import { useMemo } from "react";
import Link from "next/link";

import { AgendaList, SaveButton } from "@/components/agenda-list";
import { DateBlock, MonthGrid, TearStrip } from "@/components/sheet";
import { useEventStore } from "@/lib/store";
import { isPast, useMounted, useNow } from "@/lib/today";
import type { EventItem } from "@/lib/seed";
import {
  buildMonthCells,
  buildWhatsAppShareText,
  formatCategory,
  formatEventDate,
  formatEventTime,
  formatMonthYear,
  formatPrice,
  sortBySoonest,
} from "@/lib/event-utils";

type EventDetailViewProps = {
  event: EventItem;
  related: EventItem[];
};

export function EventDetailView({ event, related }: EventDetailViewProps) {
  const now = useNow();
  const allEvents = useEventStore((state) => state.events);
  const mounted = useMounted();
  const pageUrl = mounted ? `${window.location.origin}/event/${event.id}` : `/event/${event.id}`;
  const waLink = `https://wa.me/?text=${encodeURIComponent(buildWhatsAppShareText(event, pageUrl))}`;
  const past = isPast(event, now);
  const { relatedList, sameKind } = useMemo(() => {
    const byId = new Map(allEvents.map((item) => [item.id, item]));
    const kin = sortBySoonest(related.map((item) => byId.get(item.id) ?? item)).filter((item) => !isPast(item, now));
    if (kin.length > 0) return { relatedList: kin.slice(0, 3), sameKind: true };
    const others = sortBySoonest(allEvents).filter((item) => item.id !== event.id && !isPast(item, now));
    return { relatedList: others.slice(0, 3), sameKind: false };
  }, [related, allEvents, now, event.id]);

  const year = Number(event.date.slice(0, 4));
  const monthNumber = Number(event.date.slice(5, 7));
  const cells = useMemo(() => buildMonthCells(year, monthNumber - 1), [year, monthNumber]);
  const byDate = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    for (const item of allEvents) {
      if (!item.date.startsWith(event.date.slice(0, 7))) continue;
      map.set(item.date, [...(map.get(item.date) ?? []), item]);
    }
    return map;
  }, [allEvents, event.date]);

  return (
    <>
      <section className="shell">
        <Link href="/" className="crumb">
          Kembali ke kalender
        </Link>

        <article className="leaf">
          <TearStrip title={formatMonthYear(event.date)} heading={false}>
            <span className="tear-tag">{formatCategory(event.category)}</span>
          </TearStrip>

          <div className="leaf-body">
            <div className="leaf-date leaf-date--event">
              <DateBlock date={event.date} note={past ? "Sudah lewat" : undefined} />
              <MonthGrid
                cells={cells}
                byDate={byDate}
                selected={event.date}
                today={now.slice(0, 10)}
                label={`Kalender ${formatMonthYear(event.date)}`}
                mini
              />
            </div>

            <div className="pick">
              <h1 className="pick-title">{event.title}</h1>
              <div className="pick-save">
                <SaveButton id={event.id} title={event.title} withLabel primary past={past} />
              </div>
              <p className="pick-desc">{event.description}</p>
              <dl className="facts">
                <div>
                  <dt>Tanggal</dt>
                  <dd>{formatEventDate(event.date)}</dd>
                </div>
                <div>
                  <dt>Jam</dt>
                  <dd>{formatEventTime(event.time)}</dd>
                </div>
                <div>
                  <dt>Harga</dt>
                  <dd>{formatPrice(event.price)}</dd>
                </div>
                <div>
                  <dt>Penyelenggara</dt>
                  <dd>{event.organizer}</dd>
                </div>
                <div className="facts-wide">
                  <dt>Tempat</dt>
                  <dd>{event.location}</dd>
                </div>
              </dl>
              <div className="pick-actions">
                <a className="btn btn-line" href={waLink} target="_blank" rel="noreferrer">
                  Bagikan lewat WhatsApp
                </a>
                <a className="btn btn-line" href={event.link} target="_blank" rel="noreferrer">
                  Situs penyelenggara
                </a>
              </div>
            </div>
          </div>
        </article>
      </section>

      {relatedList.length > 0 ? (
        <section className="shell section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 className="section-title" id="related-title">
              {sameKind ? `${formatCategory(event.category)} berikutnya` : "Acara berikutnya"}
            </h2>
            <div className="section-aside">
              <Link href="/" className="btn-text">
                Semua acara
              </Link>
            </div>
          </div>
          <AgendaList events={relatedList} />
        </section>
      ) : null}
    </>
  );
}
