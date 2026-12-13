"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { seedEvents, type EventItem } from "./seed";

type EventInput = Omit<EventItem, "createdAt"> & { createdAt?: string };

type EventStore = {
  events: EventItem[];
  saved: string[];
  lastRemoved: string | null;
  undoRemove: () => void;
  dismissUndo: () => void;
  addEvent: (event: EventInput) => void;
  removeEvent: (id: string) => void;
  updateEvent: (id: string, updates: Partial<Omit<EventItem, "id" | "createdAt">>) => void;
  toggleSave: (id: string) => void;
  isSaved: (id: string) => boolean;
};

const now = () => new Date().toISOString();

export const useEventStore = create<EventStore>()(
  persist(
    (set, get) => ({
      events: seedEvents,
      saved: [],
      lastRemoved: null,
      undoRemove: () =>
        set((state) =>
          state.lastRemoved && !state.saved.includes(state.lastRemoved)
            ? { saved: [...state.saved, state.lastRemoved], lastRemoved: null }
            : { lastRemoved: null },
        ),
      dismissUndo: () => set({ lastRemoved: null }),
      addEvent: (event) =>
        set((state) => ({
          events: [
            {
              ...event,
              createdAt: event.createdAt ?? now(),
            },
            ...state.events,
          ],
        })),
      removeEvent: (id) =>
        set((state) => ({
          events: state.events.filter((item) => item.id !== id),
          saved: state.saved.filter((savedId) => savedId !== id),
        })),
      updateEvent: (id, updates) =>
        set((state) => ({
          events: state.events.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...updates,
                }
              : item,
          ),
        })),
      toggleSave: (id) => {
        const { saved } = get();
        const removing = saved.includes(id);
        set({
          saved: removing ? saved.filter((savedId) => savedId !== id) : [...saved, id],
          lastRemoved: removing ? id : null,
        });
      },
      isSaved: (id) => get().saved.includes(id),
    }),
    {
      name: "besok-libur-store",
      version: 4,
      storage: createJSONStorage(() => localStorage),
      migrate: (persisted, version) => {
        const state = persisted as { events?: EventItem[]; saved?: string[] };
        if (version < 1 && Array.isArray(state.events)) {
          const titles = new Map(seedEvents.map((event) => [event.id, event.title]));
          state.events = state.events.map((event) =>
            titles.has(event.id) ? { ...event, title: titles.get(event.id) as string } : event,
          );
        }
        if (version < 2 && Array.isArray(state.events)) {
          const copy = new Map(seedEvents.map((event) => [event.id, event.description]));
          state.events = state.events.map((event) =>
            copy.has(event.id) ? { ...event, description: copy.get(event.id) as string } : event,
          );
        }
        if (version < 4 && Array.isArray(state.events)) {
          const titles = new Map(seedEvents.map((event) => [event.id, event.title]));
          state.events = state.events.map((event) => {
            const { shortTitle: _drop, ...rest } = event as EventItem & { shortTitle?: string };
            void _drop;
            return titles.has(event.id) ? { ...rest, title: titles.get(event.id) as string } : rest;
          });
        }
        return state as EventStore;
      },
      partialize: (state) => ({
        events: state.events,
        saved: state.saved,
      }),
    },
  ),
);
