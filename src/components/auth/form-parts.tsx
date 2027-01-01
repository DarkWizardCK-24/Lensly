"use client";

import { clsx } from "clsx";
import { AlertTriangle, CheckCircle2, CircleAlert, Mail } from "lucide-react";

export function Banner({ tone, children }: { tone: "error" | "info" | "warn"; children: React.ReactNode }) {
  const Icon = tone === "error" ? CircleAlert : tone === "info" ? CheckCircle2 : AlertTriangle;
  const c = tone === "error" ? "border-expense/30 bg-expense/10 text-expense" : tone === "info" ? "border-income/30 bg-income/10 text-income" : "border-warning/40 bg-warning/10 text-foreground";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={clsx("mb-4 flex items-start gap-3 rounded-2xl border p-3 text-sm", c)}>
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden />
      <p className="leading-relaxed text-foreground">{children}</p>
    </div>
  );
}

export function Field({ label, error, icon: Icon, children }: { label: string; error?: string; icon: typeof Mail; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      <span className={clsx("flex items-center gap-2 rounded-2xl border bg-surface px-3.5 transition focus-within:ring-2 focus-within:ring-brand/40", error ? "border-expense" : "border-border focus-within:border-brand")}>
        <Icon size={18} className="text-muted" aria-hidden />
        {children}
      </span>
      {error && <span className="mt-1 block text-xs font-medium text-expense">{error}</span>}
    </label>
  );
}

export const input = "h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted/70";
