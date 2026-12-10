"use client";

import { useEffect } from "react";

import { useEventStore } from "@/lib/store";

export default function UndoBar() {
  const lastRemoved = useEventStore((state) => state.lastRemoved);
  const title = useEventStore((state) => state.events.find((event) => event.id === state.lastRemoved)?.title);
  const undoRemove = useEventStore((state) => state.undoRemove);
  const dismissUndo = useEventStore((state) => state.dismissUndo);

  useEffect(() => {
    if (!lastRemoved) return;
    const timer = window.setTimeout(dismissUndo, 8000);
    return () => window.clearTimeout(timer);
  }, [lastRemoved, dismissUndo]);

  return (
    <div className="undo-bar" role="status" aria-live="polite" data-open={Boolean(lastRemoved)}>
      {lastRemoved ? (
        <>
          <span>{title ?? "Acara"} dihapus dari Tersimpan.</span>
          <button type="button" className="undo-btn" onClick={undoRemove}>
            Batalkan
          </button>
        </>
      ) : null}
    </div>
  );
}
