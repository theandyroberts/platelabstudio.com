// A plate number is a lookup, even when the visitor remembers only the last digits.
export function serialDigits(query: string) {
  return /^(?:pl[\s-]*)?(\d{3,7})$/i.exec(query.trim())?.[1];
}

type Match = {sku: string; keyword_score: number; semantic_score: number; title: string; source_metadata?: unknown};

export function relevantMatches<T extends Match>(rows: T[], query: string): T[] {
  const digits = serialDigits(query);
  if (digits) return rows.filter(row => row.sku.endsWith(digits));
  if (!query) return rows;
  // The vector search returns every embedded clip, even on an empty keyword hit.
  // Keep literal matches and close neighbors of a strong lead result.
  const peak = Math.max(0, ...rows.map(row => row.semantic_score));
  const threshold = Math.max(0.32, peak - 0.045);
  const term = query.toLowerCase();
  const priority = (row: T) => {
    const metadata = row.source_metadata as {shotType?: string; timeOfDay?: string} | null;
    if (metadata?.shotType === term || metadata?.timeOfDay === term) return 3;
    if (row.title.toLowerCase().includes(term)) return 2;
    return row.keyword_score > 0 ? 1 : 0;
  };
  // Don't dilute a full set of direct hits with loosely associated scenes.
  const direct = rows.filter(row => priority(row) > 0);
  const matches = direct.length >= 3 ? direct : rows.filter(row => priority(row) || row.semantic_score >= threshold);
  return matches.sort((a,b) => priority(b) - priority(a));
}
