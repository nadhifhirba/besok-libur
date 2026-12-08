import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { EventDetailView } from "@/components/event-detail-view";
import { formatEventDate, sortBySoonest } from "@/lib/event-utils";
import { seedEvents } from "@/lib/seed";

type EventPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: EventPageProps): Promise<Metadata> {
  const { id } = await params;
  const event = seedEvents.find((item) => item.id === id);
  if (!event) return { title: "Acara tidak ditemukan" };

  return {
    title: event.title,
    description: `${event.title} pada ${formatEventDate(event.date)}, ${event.location}. ${event.description}`.slice(0, 155),
    openGraph: {
      title: event.title,
      description: `${formatEventDate(event.date)} di ${event.location}.`,
      images: [event.imageUrl],
    },
  };
}

export default async function EventPage({ params }: EventPageProps) {
  const { id } = await params;
  const event = seedEvents.find((item) => item.id === id);

  if (!event) {
    notFound();
  }

  const currentEvent = event;
  const related = sortBySoonest(
    seedEvents.filter((item) => item.id !== currentEvent.id && item.category === currentEvent.category),
  ).slice(0, 3);

  return <EventDetailView event={currentEvent} related={related} />;
}
