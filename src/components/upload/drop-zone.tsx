"use client";

import { useRef, useState } from "react";
import { clsx } from "clsx";
import { FileUp, ShieldCheck, UploadCloud } from "lucide-react";

/** Drag and drop area with a file browser button. */
export function DropZone({ live, onFiles }: { live: boolean; onFiles: (files: FileList) => void }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); onFiles(e.dataTransfer.files); }}
      className={clsx("relative grid place-items-center rounded-3xl border-2 border-dashed p-10 text-center transition", drag ? "border-brand bg-brand-soft" : "border-border bg-surface hover:border-brand/50")}
    >
      <div>
        <span className="grad-brand tile-shadow mx-auto grid size-16 place-items-center rounded-2xl text-white"><UploadCloud size={30} aria-hidden /></span>
        <p className="mt-4 text-lg font-bold">Drag &amp; drop statements here</p>
        <p className="mt-1 text-sm text-muted">or</p>
        <button onClick={() => inputRef.current?.click()} className="mt-2 inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-bold transition hover:bg-surface-muted active:scale-95"><FileUp size={16} aria-hidden /> Browse files</button>
        <input ref={inputRef} type="file" multiple accept=".pdf,.csv,.xlsx,.xls" className="sr-only" aria-label="Choose statement files" onChange={(e) => { if (e.target.files) onFiles(e.target.files); e.target.value = ""; }} />
        <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted"><ShieldCheck size={14} aria-hidden /> {live ? "Files are processed in memory on the server and are not stored." : "In sample mode files stay in this browser."}</p>
      </div>
    </div>
  );
}
