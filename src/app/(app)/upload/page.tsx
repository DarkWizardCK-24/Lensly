"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ChevronRight, FlaskConical, Loader2, Server } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { checkFile, safeName } from "@/lib/file-checks";
import { inspectStatement, ProcessError, processStatement } from "@/lib/processing";
import { useReports } from "@/lib/reports";
import { BookFormModal } from "@/components/reports/book-form";
import { Chip, Reveal } from "@/components/ui";
import { BookPicker } from "@/components/upload/book-picker";
import { DropZone } from "@/components/upload/drop-zone";
import { PasswordModal } from "@/components/upload/password-modal";
import { STAGES, type UploadItem } from "@/components/upload/types";
import { UploadItemCard } from "@/components/upload/upload-item-card";

export default function UploadPage() {
  const auth = useAuth();
  const live = auth.status === "signedIn";
  const { books, reports, addReport, refresh } = useReports();
  const [bookId, setBookId] = useState<string>("");
  const [items, setItems] = useState<UploadItem[]>([]);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [newBook, setNewBook] = useState(false);
  const [pwFor, setPwFor] = useState<string | null>(null);
  const [pwError, setPwError] = useState<string | null>(null);
  // Passwords live only in this ref, only until processing finishes, and are never persisted or logged.
  const secrets = useRef(new Map<string, string>());
  const selected = bookId || books[0]?.id || "";
  const book = books.find((b) => b.id === selected);
  const patch = (id: string, p: Partial<UploadItem>) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...p } : i)));

  const addFiles = useCallback(async (list: FileList | File[]) => {
    // Snapshot first: the input's FileList is live and is emptied as soon as the input is reset.
    const files = Array.from(list);
    const next: UploadItem[] = [];
    const token = live ? await auth.getToken() : null;
    // The list may not have loaded yet (e.g. straight after navigating here): ask the server so duplicates are always caught.
    const known = (live ? await refresh() : null) ?? reports;
    for (const file of files) {
      const c = await checkFile(file);
      const it: UploadItem = { id: Math.random().toString(36).slice(2), file, kind: c.ok ? c.kind : undefined, encrypted: c.ok && c.encrypted, error: c.ok ? undefined : c.error, unlocked: false, stage: -1 };
      if (c.ok && token) {
        try {
          const info = await inspectStatement(token, file); // the server is the authority on encryption and file health
          it.encrypted = info.encrypted;
          it.sha = info.sha256;
          const dup = known.find((r) => r.sha256 === info.sha256);
          if (dup) {
            it.existing = dup.id;
            it.error = "You've already uploaded this exact file.";
          }
        } catch (e) {
          if (e instanceof ProcessError && e.code !== "unreachable") it.error = e.message;
        }
      }
      next.push(it);
    }
    setItems((cur) => [...cur, ...next]);
  }, [live, auth, reports, refresh]);

  const remove = (id: string) => {
    secrets.current.delete(id);
    setItems((cur) => cur.filter((i) => i.id !== id));
  };

  // ---------------------------------------------------------------- live (server) processing
  const processLive = async (it: UploadItem, ocr = false) => {
    if (!selected) return;
    patch(it.id, { stage: 0, error: undefined, needOcr: false, triedOnce: true });
    const token = await auth.getToken();
    if (!token) return patch(it.id, { stage: -1, error: "Please sign in again." });
    try {
      // The server saves the report (statement, transactions, first version) atomically when it is given a Report Book.
      const res = await processStatement(token, it.file, { password: secrets.current.get(it.id), ocr, bookId: selected, reportName: safeName(it.file.name).replace(/\.[^.]+$/, "").slice(0, 80) });
      const reportId = res.report_id ?? "";
      await refresh();
      patch(it.id, { stage: STAGES.length, unlocked: false, result: { n: res.transactions.length, recon: res.reconciliation.status, warnings: res.warnings, ocrUsed: res.ocr_used, reportId } });
      setDone((d) => [...d, it.id]);
    } catch (e) {
      const err = e instanceof ProcessError ? e : new ProcessError("error", "Something went wrong while processing this file.");
      if (err.code === "duplicate_statement") {
        const existing = typeof err.details?.report_id === "string" ? err.details.report_id : undefined;
        patch(it.id, { stage: -1, existing, error: "You've already uploaded this exact file." });
      } else if (err.code === "password_required" || err.code === "password_incorrect") {
        patch(it.id, { stage: -1, encrypted: true, unlocked: false });
        setPwError(err.code === "password_incorrect" ? err.message : null);
        setPwFor(it.id); // let the user retry with a corrected password — nothing was saved, so no duplicates
      } else if (err.code === "ocr_required") {
        patch(it.id, { stage: -1, needOcr: true });
      } else {
        patch(it.id, { stage: -1, error: err.message });
      }
    } finally {
      secrets.current.delete(it.id); // cleared after every attempt, success or failure
    }
  };

  const submitPassword = (pw: string) => {
    const id = pwFor;
    if (!id) return;
    if (pw.length === 0) return setPwError("Enter the document password.");
    secrets.current.set(id, pw);
    const it = items.find((i) => i.id === id);
    patch(id, { unlocked: true });
    setPwFor(null);
    setPwError(null);
    if (live && it?.triedOnce) void processLive({ ...it, unlocked: true }); // retry straight away with the corrected password
  };

  const ready = items.filter((i) => !i.error && !i.needOcr && (!i.encrypted || i.unlocked) && i.stage === -1);
  const blocked = items.some((i) => !i.error && i.encrypted && !i.unlocked);

  // ---------------------------------------------------------------- preview (sample mode)
  const runPreview = async (it: UploadItem) => {
    for (let s = 0; s < STAGES.length; s++) {
      patch(it.id, { stage: s });
      await new Promise((r) => setTimeout(r, 450));
    }
    secrets.current.delete(it.id);
    addReport({ bookId: selected, name: safeName(it.file.name).replace(/\.[^.]+$/, ""), source: safeName(it.file.name), sizeBytes: it.file.size, period: "—", status: "uploaded" });
    patch(it.id, { stage: STAGES.length, unlocked: false });
    setDone((d) => [...d, it.id]);
  };

  const run = async () => {
    if (!selected || ready.length === 0) return;
    setRunning(true);
    for (const it of ready) await (live ? processLive(it) : runPreview(it));
    setRunning(false);
  };

  return (
    <div className="space-y-8">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Upload center</h1>
            <p className="text-sm text-muted">Add statements to a Report Book. PDF, CSV, XLSX and XLS up to 25 MB.</p>
          </div>
          {live ? (
            <Chip tone="ok"><Server size={12} /> Processed securely on the server</Chip>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning/15 px-3 py-1 text-xs font-semibold"><FlaskConical size={13} aria-hidden /> Preview flow — sign in for real processing</span>
          )}
        </div>
      </Reveal>

      <Reveal delay={0.05}>
        <section className="card p-5" aria-labelledby="dest-h">
          <h2 id="dest-h" className="mb-3 font-bold">1 · Choose a Report Book</h2>
          <BookPicker books={books} selected={selected} onSelect={setBookId} onCreate={() => setNewBook(true)} />
        </section>
      </Reveal>

      <Reveal delay={0.1}>
        <section aria-labelledby="drop-h">
          <h2 id="drop-h" className="mb-3 font-bold">2 · Add statements</h2>
          <DropZone live={live} onFiles={(files) => void addFiles(files)} />
        </section>
      </Reveal>

      {items.length > 0 && (
        <section aria-labelledby="queue-h" className="space-y-3">
          <h2 id="queue-h" className="font-bold">3 · Review &amp; analyze</h2>
          {items.map((it) => (
            <UploadItemCard key={it.id} item={it} live={live} running={running} onRemove={() => remove(it.id)} onEnterPassword={() => { setPwError(null); setPwFor(it.id); }} onReadWithOcr={() => void processLive(it, true)} />
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-sm text-muted">
              {blocked ? "Enter the password for protected files, or remove them." : ready.length ? `${ready.length} file${ready.length === 1 ? "" : "s"} ready for “${book?.name ?? "—"}”.` : "Nothing waiting."}
            </p>
            <button onClick={run} disabled={running || ready.length === 0 || blocked || !selected} className="grad-brand inline-flex h-12 items-center gap-2 rounded-2xl px-6 text-sm font-bold text-white shadow-lg shadow-rose-500/30 transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50">
              {running ? <Loader2 size={18} className="animate-spin" /> : <ChevronRight size={18} />} {running ? "Processing…" : "Analyze statements"}
            </button>
          </div>
        </section>
      )}

      {done.length > 0 && (
        <div role="status" className="card flex flex-wrap items-center gap-3 border-income/40 p-4">
          <CheckCircle2 className="text-income" aria-hidden />
          <p className="flex-1 text-sm">
            <strong>{done.length}</strong> statement{done.length === 1 ? "" : "s"} added to <strong>{book?.name}</strong>
            {live ? " and analyzed — review the transactions in the report." : " with status Awaiting parser — sign in to process real statements."}
          </p>
          <Link href="/reports" className="text-sm font-bold text-brand hover:underline">Open Reports →</Link>
        </div>
      )}

      <PasswordModal open={pwFor !== null} error={pwError} onClose={() => { setPwFor(null); setPwError(null); }} onSubmit={submitPassword} fileName={items.find((i) => i.id === pwFor)?.file.name ?? ""} />
      <BookFormModal open={newBook} onClose={() => setNewBook(false)} onSaved={(b) => setBookId(b.id)} />
    </div>
  );
}
