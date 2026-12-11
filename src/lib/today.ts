"use client";

import { useSyncExternalStore } from "react";

const SERVER_TODAY = "2026-12-10";

function subscribe() {
  return () => {};
}

const jakartaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function readToday() {
  return jakartaDate.format(new Date());
}

export function useToday() {
  return useSyncExternalStore(subscribe, readToday, () => SERVER_TODAY);
}

export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
