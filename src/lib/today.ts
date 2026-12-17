"use client";

import { createContext, createElement, useContext, useSyncExternalStore, type ReactNode } from "react";

const ServerToday = createContext("");

export function TodayProvider({ value, children }: { value: string; children: ReactNode }) {
  return createElement(ServerToday.Provider, { value }, children);
}

function subscribe() {
  return () => {};
}

function msToJakartaMidnight() {
  const wib = Date.now() + 7 * 3_600_000;
  const day = 86_400_000;
  return day - (wib % day) + 1_000;
}

function subscribeMidnight(onChange: () => void) {
  let timer = window.setTimeout(function tick() {
    onChange();
    timer = window.setTimeout(tick, msToJakartaMidnight());
  }, msToJakartaMidnight());
  const onVisible = () => {
    if (document.visibilityState === "visible") onChange();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    window.clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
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
  const server = useContext(ServerToday);
  return useSyncExternalStore(subscribeMidnight, readToday, () => (server ? server.slice(0, 10) : readToday()));
}

/** Jakarta "YYYY-MM-DD HH:MM", refreshed every half minute. */
export function useNow() {
  const server = useContext(ServerToday);
  return useSyncExternalStore(subscribeMinute, readNow, () => server || readNow());
}

export function isPast(event: { date: string; time: string }, now: string) {
  return `${event.date} ${event.time}` <= now;
}

export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
