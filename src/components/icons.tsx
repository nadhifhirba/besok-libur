type IconProps = { className?: string };

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: "false" as const,
};

export function IconBookmark({ className }: IconProps) {
  return (
    <svg {...base} className={className} aria-hidden="true" focusable="false">
      <path d="M6 4h12v16l-6-4.2L6 20V4Z" />
    </svg>
  );
}

export function IconBookmarkFilled({ className }: IconProps) {
  return (
    <svg {...base} fill="currentColor" className={className} aria-hidden="true" focusable="false">
      <path d="M6 4h12v16l-6-4.2L6 20V4Z" />
    </svg>
  );
}
