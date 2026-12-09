"use client";

import { useSyncExternalStore } from "react";

const SERVER_TODAY = "2026-12-09";

function subscribe() {
  return () => {};
}

function readToday() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function useToday() {
  return useSyncExternalStore(subscribe, readToday, () => SERVER_TODAY);
}

export function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
