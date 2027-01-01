"use client";

import Link from "next/link";
import { clsx } from "clsx";
import { AlertCircle, CheckCircle2, FileSpreadsheet, FileText, KeyRound, Loader2, Lock, ScanText, Trash2 } from "lucide-react";
import { formatBytes, safeName, type FileKind } from "@/lib/file-checks";
import { Chip } from "@/components/ui";
import { STAGES, type UploadItem } from "@/components/upload/types";

const KIND_ICON: Record<FileKind, typeof FileText> = { pdf: FileText, csv: FileSpreadsheet, xlsx: FileSpreadsheet, xls: FileSpreadsheet };

const RECON = { reconciled: ["Reconciled", "ok"], warnings: ["Reconciled with warnings", "warn"], not_reconciled: ["Not reconciled", "bad"], unknown: ["Couldn't reconcile", "muted"] } as const;

/** One file in the queue: its state, its progress and what was found in it. */
export function UploadItemCard({ item: it, live, running, onRemove, onEnterPassword, onReadWithOcr }: {
  item: UploadItem;
  live: boolean;
  running: boolean;
  onRemove: () => void;
  onEnterPassword: () => void;
  onReadWithOcr: () => void;
}) {
  const Icon = it.kind ? KIND_ICON[it.kind] : AlertCircle;
  const finished = it.stage === STAGES.length;
  const working = live && it.stage === 0;
  const [reconLabel, reconTone] = it.result ? RECON[it.result.recon as keyof typeof RECON] ?? RECON.unknown : RECON.unknown;
  return (
    <div className="card p-4">
      <div className="flex items-center gap-4">
        <span className={clsx("grid size-11 shrink-0 place-items-center rounded-xl text-white", it.error ? "grad-expense" : finished ? "grad-income" : "grad-ember")}>
          {finished ? <CheckCircle2 size={20} /> : <Icon size={20} />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-bold">{safeName(it.file.name)}</p>
          <p className="text-xs text-muted">{formatBytes(it.file.size)} · {it.kind?.toUpperCase() ?? "unknown"}</p>
          {it.error && <p role="alert" className="mt-1 text-sm font-medium text-expense">{it.error} {it.existing && <Link href={`/reports/${it.existing}`} className="font-bold underline">Open it</Link>}</p>}
          {!it.error && it.encrypted && !it.unlocked && it.stage === -1 && <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-warning"><Lock size={14} /> Password-protected — enter the password to continue.</p>}
          {!it.error && it.unlocked && it.stage === -1 && <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-income"><KeyRound size={14} /> Password ready (kept in memory only).</p>}
          {it.needOcr && (
            <p className="mt-1 flex flex-wrap items-center gap-2 text-sm font-medium text-warning"><ScanText size={14} /> This looks like a scanned document.
              <button onClick={onReadWithOcr} className="rounded-lg bg-warning/20 px-3 py-1 font-bold text-foreground hover:bg-warning/30">Read it with OCR</button></p>
          )}
        </div>
        {!it.error && it.encrypted && !it.unlocked && it.stage === -1 && (
          <button onClick={onEnterPassword} className="grad-brand inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold text-white"><KeyRound size={15} /> Enter password</button>
        )}
        {!running && !working && it.stage < STAGES.length && (
          <button onClick={onRemove} aria-label={`Remove ${it.file.name}`} className="grid size-9 place-items-center rounded-xl text-muted hover:bg-surface-muted hover:text-expense"><Trash2 size={17} /></button>
        )}
      </div>

      {working && (
        <div className="mt-4" role="status">
          <div className="h-2 overflow-hidden rounded-full bg-surface-muted"><div className="grad-brand h-full w-1/3 animate-pulse rounded-full" /></div>
          <p className="mt-2 flex items-center gap-2 text-xs text-muted"><Loader2 size={13} className="animate-spin" /> Processing on the server — unlocking, reading, normalizing and reconciling…</p>
        </div>
      )}

      {!live && it.stage >= 0 && (
        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-surface-muted" role="progressbar" aria-valuemin={0} aria-valuemax={STAGES.length} aria-valuenow={it.stage}>
            <div className="grad-brand h-full rounded-full transition-all duration-500" style={{ width: `${(Math.min(it.stage + (finished ? 0 : 1), STAGES.length) / STAGES.length) * 100}%` }} />
          </div>
          <ol className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:grid-cols-3">
            {STAGES.map((s, i) => (
              <li key={s} className={clsx("flex items-center gap-1.5", i < it.stage || finished ? "text-income" : i === it.stage ? "font-bold text-brand" : "text-muted")}>
                {i < it.stage || finished ? <CheckCircle2 size={13} /> : i === it.stage ? <Loader2 size={13} className="animate-spin" /> : <span className="size-3 rounded-full border border-border" />} {s}
              </li>
            ))}
          </ol>
        </div>
      )}

      {finished && it.result && (
        <div className="mt-4 space-y-2 rounded-2xl bg-surface-muted p-4 text-sm">
          <div className="flex flex-wrap items-center gap-2">
            <strong>{it.result.n} transactions found</strong><Chip tone={reconTone}>{reconLabel}</Chip>
            {it.result.ocrUsed && <Chip tone="warn"><ScanText size={11} /> OCR used — check flagged rows</Chip>}
            <Link href={`/reports/${it.result.reportId}`} className="ml-auto font-bold text-brand hover:underline">Open report →</Link>
          </div>
          {it.result.warnings.length > 0 && <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted">{it.result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
        </div>
      )}
    </div>
  );
}
