"use client";

import { clsx } from "clsx";

export function Tabs<T extends string>({ tabs, value, onChange }: { tabs: { id: T; label: string; badge?: string | number }[]; value: T; onChange: (t: T) => void }) {
  return (
    <div role="tablist" className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-surface p-1.5">
      {tabs.map((t) => (
        <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
          className={clsx("flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition", value === t.id ? "grad-brand text-white shadow-md shadow-rose-500/30" : "text-muted hover:bg-surface-muted hover:text-foreground")}>
          {t.label}
          {t.badge !== undefined && <span className={clsx("rounded-full px-2 py-0.5 text-[11px]", value === t.id ? "bg-white/25" : "bg-surface-muted")}>{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}
