import type { Statement } from "./types";

export type Recon = {
  status: "reconciled" | "warnings" | "not_reconciled" | "unknown";
  credits: number;
  debits: number;
  expectedClosing: number;
  statementClosing: number | null;
  difference: number;
  rowIssues: { id: string; index: number; expected: number; printed: number }[];
};

/** Opening + credits − debits = closing, plus a row-by-row running-balance check. Never forces numbers to match. */
export function reconcile(st: Statement): Recon {
  const credits = st.txns.reduce((sum, t) => sum + t.credit, 0);
  const debits = st.txns.reduce((sum, t) => sum + t.debit, 0);
  const opening = st.meta.opening;
  const closing = st.meta.closing;
  const expectedClosing = (opening ?? 0) + credits - debits;
  const rowIssues: Recon["rowIssues"] = [];
  let prev: number | null = opening;
  st.txns.forEach((t, index) => {
    if (t.balance !== null && prev !== null) {
      const expected = prev + t.credit - t.debit;
      if (expected !== t.balance) rowIssues.push({ id: t.id, index, expected, printed: t.balance });
    }
    if (t.balance !== null) prev = t.balance;
  });
  if (opening === null || closing === null) return { status: "unknown", credits, debits, expectedClosing, statementClosing: closing, difference: 0, rowIssues };
  const difference = closing - expectedClosing;
  const status: Recon["status"] = difference !== 0 ? "not_reconciled" : rowIssues.length ? "warnings" : "reconciled";
  return { status, credits, debits, expectedClosing, statementClosing: closing, difference, rowIssues };
}
