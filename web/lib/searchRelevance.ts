// A plate number is a lookup, even when the visitor remembers only the last digits.
export function serialDigits(query: string) {
  return /^(?:pl[\s-]*)?(\d{3,7})$/i.exec(query.trim())?.[1];
}

type Match = {sku: string; keyword_score: number; semantic_score: number; title: string};

export function relevantMatches<T extends Match>(rows: T[], query: string): T[] {
  const digits = serialDigits(query);
  if (digits) return rows.filter(row => row.sku.endsWith(digits));
  if (!query) return rows;
  // The vector search returns every embedded clip, even on an empty keyword hit.
  // Keep literal matches and close neighbors of a strong lead result.
  const peak = Math.max(0, ...rows.map(row => row.semantic_score));
  const threshold = Math.max(0.32, peak - 0.045);
  const term = query.toLowerCase();
  const priority = (row: T) => row.title.toLowerCase().includes(term) ? 2 : row.keyword_score > 0 ? 1 : 0;
  return rows.filter(row => priority(row) || row.semantic_score >= threshold)
    .sort((a,b) => priority(b) - priority(a));
}
