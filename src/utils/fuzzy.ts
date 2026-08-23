/** Subsequence fuzzy match. Returns null if no match, otherwise a score (higher = better). */
export function fuzzyScore(query: string, target: string): number | null {
  const q = query.toLowerCase().replace(/\s+/g, "");
  const t = target.toLowerCase();
  if (q.length === 0) return 0;

  let score = 0;
  let ti = 0;
  let streak = 0;

  for (const ch of q) {
    const found = t.indexOf(ch, ti);
    if (found === -1) return null;
    streak = found === ti ? streak + 1 : 0;
    score += 10 + streak * 4 - Math.min(found - ti, 10);
    if (found === 0 || t[found - 1] === " " || t[found - 1] === "-") score += 6;
    ti = found + 1;
  }

  // Prefer shorter targets.
  return score - Math.floor(t.length / 8);
}
