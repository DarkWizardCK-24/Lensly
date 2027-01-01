"use client";

import { clsx } from "clsx";

export function Chip({ tone = "muted", children, title }: { tone?: "muted" | "ok" | "warn" | "bad" | "brand"; children: React.ReactNode; title?: string }) {
  const c = { muted: "bg-surface-muted text-muted", ok: "bg-income/10 text-income", warn: "bg-warning/20 text-foreground", bad: "bg-expense/10 text-expense", brand: "bg-brand-soft text-brand" }[tone];
  return <span title={title} className={clsx("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold", c)}>{children}</span>;
}
