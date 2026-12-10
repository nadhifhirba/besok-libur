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
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        events: state.events,
        saved: state.saved,
      }),
    },
  ),
);
