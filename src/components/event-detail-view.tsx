"use client";

import Image from "next/image";
import Link from "next/link";

import { AgendaList, SaveButton } from "@/components/agenda-list";
import { DateBlock, SheetHead, TornEdge } from "@/components/sheet";
import type { EventItem } from "@/lib/seed";
import {
  buildWhatsAppShareText,
  formatCategory,
  formatEventDate,
  formatEventTime,
  formatMonthYear,
  formatPrice,
  shortPlace,
} from "@/lib/event-utils";

type EventDetailViewProps = {
  event: EventItem;
  related: EventItem[];
};

export function EventDetailView({ event, related }: EventDetailViewProps) {
  const waLink = `https://wa.me/?text=${encodeURIComponent(buildWhatsAppShareText(event))}`;

  return (
    <>
      <section className="wall">
        <div className="shell">
          <Link href="/" className="crumb">
            Semua acara
          </Link>

          <article className="sheet rise">
            <div className="binding" aria-hidden="true" />
            <SheetHead left={formatMonthYear(event.date)} right={formatCategory(event.category)} />

            <div className="sheet-body">
              <DateBlock date={event.date} meta={formatEventTime(event.time)} />

              <div className="pick">
                <h1 className="pick-title">{event.title}</h1>
                <p className="pick-desc">{event.description}</p>
                <dl className="facts">
                  <div>
                    <dt>Tanggal</dt>
                    <dd>{formatEventDate(event.date)}</dd>
                  </div>
                  <div>
                    <dt>Harga</dt>
                    <dd>{formatPrice(event.price)}</dd>
                  </div>
                  <div>
                    <dt>Tempat</dt>
                    <dd>{shortPlace(event.location)}</dd>
                  </div>
                </dl>
                <div className="pick-actions">
                  <a className="btn" href={event.link} target="_blank" rel="noreferrer">
                    Buka sumber acara
                  </a>
                  <SaveButton id={event.id} title={event.title} withLabel />
                  <a className="btn-text" href={waLink} target="_blank" rel="noreferrer">
                    Bagikan ke WhatsApp
                  </a>
                </div>
              </div>
            </div>

            <TornEdge />
          </article>
        </div>
      </section>

      <div className="shell">
        <figure className="detail-photo">
          <Image
            src={event.imageUrl}
            alt={event.title}
            width={1200}
            height={800}
            sizes="(max-width: 1180px) 100vw, 1180px"
            priority
          />
        </figure>

        <dl className="detail-facts">
          <div>
            <dt>Tanggal</dt>
            <dd>{formatEventDate(event.date)}</dd>
          </div>
          <div>
            <dt>Jam</dt>
            <dd>{formatEventTime(event.time)}</dd>
          </div>
          <div>
            <dt>Lokasi</dt>
            <dd>{event.location}</dd>
          </div>
          <div>
            <dt>Penyelenggara</dt>
            <dd>{event.organizer}</dd>
          </div>
        </dl>
      </div>

      {related.length > 0 ? (
        <section className="shell section" aria-labelledby="related-title">
          <div className="section-head">
            <h2 className="section-title" id="related-title">
              Acara serupa
            </h2>
            <div className="section-aside">
              <Link href="/" className="btn-text">
                Semua acara
              </Link>
            </div>
          </div>
          <AgendaList events={related} />
        </section>
      ) : null}
    </>
  );
}
