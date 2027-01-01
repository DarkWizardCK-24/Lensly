/**
 * Report Books + reports.
 *  - Signed in   → the API is the source of truth (Phase 6): everything is persisted server-side.
 *  - Sample mode → illustrative data kept in this browser only.
 */
export type ReportBook = { id: string; name: string; description: string; color: string; icon: string; createdAt: number; reportCount?: number };

export type ReportStatus = "sample" | "uploaded" | "analyzed";

export type Report = {
  id: string;
  bookId: string;
  name: string;
  source: string; // original file name — display only, never used as a path
  sizeBytes: number;
  period: string;
  status: ReportStatus;
  createdAt: number;
  sha256?: string; // content hash from the server, used to detect duplicate uploads
  creditsMinor?: number;
  debitsMinor?: number;
  // live (server) reports only
  reconStatus?: "reconciled" | "warnings" | "not_reconciled" | "unknown";
  txnCount?: number;
  reviewedCount?: number;
  currentVersion?: number;
};

export const BOOK_COLORS = ["#e11d48", "#ff7a2f", "#f59e0b", "#0ea5e9", "#8b5cf6", "#14b8a6"];

export const BOOK_ICONS = ["folder", "wallet", "briefcase", "users", "house", "landmark"] as const;

export type State = { books: ReportBook[]; reports: Report[] };

export type BookInput = Omit<ReportBook, "id" | "createdAt" | "reportCount">;
