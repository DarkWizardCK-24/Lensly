"use client";

import { clsx } from "clsx";
import { X } from "lucide-react";

export function Kpi({ label, value, icon: Icon, tone, sub }: { label: string; value: string; icon: typeof X; tone: string; sub?: string }) {
  return (
    <div className="card card-lift flex items-center gap-4 p-5">
      <span className={clsx("tile-shadow grid size-12 shrink-0 place-items-center rounded-2xl text-white", tone)}><Icon size={22} aria-hidden /></span>
      <div className="min-w-0">
        <p className="text-sm text-muted">{label}</p>
        <p className="truncate text-xl font-extrabold tracking-tight">{value}</p>
        {sub && <p className="text-xs text-muted">{sub}</p>}
      </div>
    </div>
  );
}
