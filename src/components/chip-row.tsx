"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";

type Props = { label: string; children: ReactNode };

export function ChipRow({ label, children }: Props) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(false);

  function read() {
    const node = rowRef.current;
    if (!node) return;
    setAtEnd(node.scrollWidth - node.clientWidth - node.scrollLeft < 8);
  }

  useEffect(() => {
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  function more() {
    const node = rowRef.current;
    if (!node) return;
    node.scrollBy({ left: node.clientWidth * 0.7, behavior: "smooth" });
  }

  return (
    <div className="filters-wrap" data-end={atEnd}>
      <div className="filters" role="group" aria-label={label} ref={rowRef} onScroll={read}>
        {children}
      </div>
      <button type="button" className="filters-more" aria-label="Kategori lainnya" tabIndex={-1} onClick={more}>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
    </div>
  );
}
