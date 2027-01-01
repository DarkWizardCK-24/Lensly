import { BOOK_COLORS, type State } from "./types";

const day = 86_400_000;

export const seed = (): State => {
  const now = Date.now();
  return {
    books: [
      { id: "rb1", name: "Personal accounts", description: "Savings and salary account statements", color: BOOK_COLORS[0], icon: "wallet", createdAt: now - 90 * day },
      { id: "rb2", name: "Business", description: "Current account and card statements", color: BOOK_COLORS[1], icon: "briefcase", createdAt: now - 60 * day },
      { id: "rb3", name: "Joint account", description: "Shared household account", color: BOOK_COLORS[3], icon: "users", createdAt: now - 30 * day },
    ],
    reports: [
      { id: "r1", bookId: "rb1", name: "HDFC Savings — September", source: "sample-sept.pdf", sizeBytes: 482_000, period: "Sep 2026", status: "sample", createdAt: now - 20 * day, creditsMinor: 8_500_000, debitsMinor: 5_150_000 },
      { id: "r2", bookId: "rb1", name: "HDFC Savings — October", source: "sample-oct.pdf", sizeBytes: 455_000, period: "Oct 2026", status: "sample", createdAt: now - 3 * day, creditsMinor: 8_500_000, debitsMinor: 5_750_000 },
      { id: "r3", bookId: "rb2", name: "Current account — Q3", source: "sample-q3.xlsx", sizeBytes: 211_000, period: "Jul–Sep 2026", status: "sample", createdAt: now - 12 * day, creditsMinor: 21_400_000, debitsMinor: 16_900_000 },
      { id: "r4", bookId: "rb3", name: "Joint account — October", source: "sample-joint.csv", sizeBytes: 38_000, period: "Oct 2026", status: "sample", createdAt: now - 2 * day, creditsMinor: 4_200_000, debitsMinor: 3_650_000 },
    ],
  };
};
