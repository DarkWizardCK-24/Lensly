import type { FileKind } from "@/lib/file-checks";

type Result = { n: number; recon: string; warnings: string[]; ocrUsed: boolean; reportId: string };

export type UploadItem = {
  id: string;
  file: File;
  kind?: FileKind;
  encrypted: boolean;
  error?: string;
  unlocked: boolean; // a password was supplied (the password itself is NOT kept in React state)
  stage: number; // -1 idle, 0..n-1 running (preview) / 0 = server working (live), n done
  sha?: string;
  needOcr?: boolean;
  triedOnce?: boolean;
  existing?: string; // id of a report that already holds this exact file
  result?: Result;
};

export const STAGES = ["Validate file", "Detect & unlock", "Extract", "Normalize transactions", "Categorize", "Reconcile balances"];
