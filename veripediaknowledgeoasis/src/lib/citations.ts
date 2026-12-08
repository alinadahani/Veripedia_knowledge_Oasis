import type { Question } from "./faq";

/**
 * Inline citation markers in `indepth_answer`, e.g. "[12]" or "[^3]".
 *
 * The numbers are ids from a global bibliography in the upstream FAQ-parsing
 * project, not positions in a question's own `sources` list (e.g. q7 cites
 * [15][16][8][11] and lists 4 sources). They always appear as a cluster at the
 * end of the paragraph, so they never pointed at individual claims. "[^n]" and
 * "[n]" are the same id with inconsistent notation.
 */
const CITATION_MARKER_RX = /\[\^?(\d+)\]/g;

/** Answer text for display, with the global-id markers removed. */
export function stripCitationMarkers(text: string): string {
  return text
    .replace(CITATION_MARKER_RX, "")
    .replace(/\s+([.,;:!?])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Global citation ids referenced by an answer ("[^3]" -> "3"). */
export function citationIds(text: string): string[] {
  return [...new Set([...text.matchAll(CITATION_MARKER_RX)].map((m) => m[1]))];
}

export interface CitationIssue {
  questionId: string;
  /** Markers whose global id can't be tied to exactly one URL in this answer's sources. */
  unresolvedMarkers: string[];
  /** Listed sources that no marker in the answer resolves to. */
  uncitedSourceUrls: string[];
}

/**
 * Recovers the global id -> URL bibliography from the data itself: an id's URL
 * must appear in the `sources` of every question that cites it, so intersect
 * those sets, then repeatedly remove URLs already claimed by a resolved id.
 * Returns the ids resolved to exactly one URL.
 */
export function inferBibliography(questions: Question[]): Map<string, string> {
  const candidates = new Map<string, Set<string>>();
  for (const q of questions) {
    const urls = new Set(q.sources.map((s) => s.url));
    for (const id of citationIds(q.indepth_answer)) {
      const prev = candidates.get(id);
      candidates.set(id, prev ? new Set([...prev].filter((u) => urls.has(u))) : urls);
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    const claimed = new Map<string, string>();
    for (const [id, urls] of candidates) if (urls.size === 1) claimed.set(id, [...urls][0]);
    for (const [id, urls] of candidates) {
      if (urls.size <= 1) continue;
      const next = new Set(
        [...urls].filter((u) => ![...claimed].some(([otherId, cu]) => otherId !== id && cu === u))
      );
      if (next.size !== urls.size) {
        candidates.set(id, next);
        changed = true;
      }
    }
  }
  const bibliography = new Map<string, string>();
  for (const [id, urls] of candidates) if (urls.size === 1) bibliography.set(id, [...urls][0]);
  return bibliography;
}

/** Questions whose markers and listed sources don't line up. */
export function findCitationIssues(questions: Question[]): CitationIssue[] {
  const bibliography = inferBibliography(questions);
  const issues: CitationIssue[] = [];
  for (const q of questions) {
    const ids = citationIds(q.indepth_answer);
    const resolved = new Set(ids.map((id) => bibliography.get(id)).filter(Boolean));
    const unresolvedMarkers = ids.filter((id) => !bibliography.has(id));
    const uncitedSourceUrls = q.sources.map((s) => s.url).filter((u) => !resolved.has(u));
    if (unresolvedMarkers.length || uncitedSourceUrls.length) {
      issues.push({ questionId: q.id, unresolvedMarkers, uncitedSourceUrls });
    }
  }
  return issues;
}
