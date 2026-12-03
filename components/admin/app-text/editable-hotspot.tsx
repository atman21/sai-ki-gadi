"use client";

import type { ReactNode } from "react";

type EditableHotspotProps = {
  textKey: string;
  label?: string;
  selected: boolean;
  matched?: boolean;
  onSelect: (textKey: string) => void;
  children: ReactNode;
  className?: string;
  multiline?: boolean;
  title?: string;
};

/**
 * Clickable preview text. Visual only — does not invent catalog keys.
 */
export function EditableHotspot({
  textKey,
  label,
  selected,
  matched,
  onSelect,
  children,
  className = "",
  multiline,
  title,
}: EditableHotspotProps) {
  return (
    <button
      type="button"
      data-app-text-key={textKey}
      title={title || label || textKey}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(textKey);
      }}
      className={[
        "group relative max-w-full rounded-md text-left transition",
        "outline-none focus-visible:ring-2 focus-visible:ring-sky-500",
        selected
          ? "ring-2 ring-sky-500 bg-sky-50/90 shadow-sm"
          : matched
            ? "ring-2 ring-amber-400 bg-amber-50/80"
            : "hover:ring-2 hover:ring-sky-300 hover:bg-sky-50/60",
        multiline ? "whitespace-pre-wrap" : "whitespace-nowrap",
        className,
      ].join(" ")}
    >
      {children}
      {selected ? (
        <span className="pointer-events-none absolute -top-2 -right-2 rounded-full bg-sky-600 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-white shadow">
          Edit
        </span>
      ) : null}
    </button>
  );
}
