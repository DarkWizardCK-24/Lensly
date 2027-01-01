"use client";

import { clsx } from "clsx";

export function Bar({ value, color, gradient }: { value: number; color?: string; gradient?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-surface-muted">
      <div className={clsx("h-full rounded-full transition-all duration-700", gradient)} style={{ width: `${Math.max(0, Math.min(100, value * 100))}%`, background: color }} />
    </div>
  );
}
