"use client";

import { useSyncExternalStore } from "react";

const SERVER_TODAY = "2026-12-10";

function subscribe() {
  return () => {};
}

function subscribeMinute(onChange: () => void) {
  const timer = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(timer);
}

const jakartaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const jakartaTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jakarta",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function readToday() {
  return jakartaDate.format(new Date());
}

function readNow() {
  const now = new Date();
  return `${jakartaDate.format(now)} ${jakartaTime.format(now)}`;
}

export function useToday() {
  return useSyncExternalStore(subscribe, readToday, () => SERVER_TODAY);
}

/** Jakarta "YYYY-MM-DD HH:MM", refreshed every half minute. */
export function useNow() {
  return useSyncExternalStore(subscribeMinute, readNow, () => `${SERVER_TODAY} 00:00`);
}

export function isPast(event: { date: string; time: string }, now: string) {
  return `${event.date} ${event.time}` <= now;
}

export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
