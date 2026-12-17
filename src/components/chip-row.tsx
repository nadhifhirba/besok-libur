import type { ReactNode } from "react";

type Props = { label: string; children: ReactNode };

export function ChipRow({ label, children }: Props) {
  return (
    <div className="filters" role="group" aria-label={label}>
      {children}
    </div>
  );
}
