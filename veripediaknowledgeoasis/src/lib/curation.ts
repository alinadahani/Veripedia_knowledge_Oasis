// A single browser's "system": the concierge queues ungrounded answers here
// for expert review, the /experts page curates them, and /my-questions reads
// the same queue back. There is no server-side store — this is a front-end
// demo of the workflow, not a connected backend.

import { useSyncExternalStore } from "react";

export type CurationStatus = "uncurated" | "curated";

export interface CurationEntry {
  id: string;
  question: string;
  answer: string;
  status: CurationStatus;
  askedAt: string;
  curatedAt?: string;
  report?: string;
}

const STORAGE_KEY = "veripedia:curation-queue";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadQueue(): CurationEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// Browsers only fire `storage` events in *other* tabs, never the one that
// called setItem — so same-tab listeners (the panel you just curated from)
// need this instead to notice their own write.
const CHANGE_EVENT = "veripedia:curation-queue-changed";

function saveQueue(entries: CurationEntry[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Storage unavailable (private mode, quota) — the demo just won't persist.
  }
}

function newId(): string {
  if (isBrowser() && "randomUUID" in window.crypto) return window.crypto.randomUUID();
  return `entry-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function normalizeQuestion(question: string): string {
  return question.trim().toLowerCase();
}

/** Called when the concierge answers a question outside the Knowledge Oasis.
 * Re-asking a question already in the queue returns that entry instead of
 * duplicating it — once curated, it stays treated as a trusted answer. */
export function addToQueue(question: string, answer: string): CurationEntry {
  const entries = loadQueue();
  const normalized = normalizeQuestion(question);
  const existing = entries.find((e) => normalizeQuestion(e.question) === normalized);
  if (existing) return existing;

  const entry: CurationEntry = {
    id: newId(),
    question,
    answer,
    status: "uncurated",
    askedAt: new Date().toISOString(),
  };
  saveQueue([entry, ...entries]);
  return entry;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function generateReport(entry: CurationEntry, curatedAt: string): string {
  return [
    "Concitor Expert Panel — Review Report",
    "",
    `Question: "${entry.question}"`,
    `Asked: ${formatDate(entry.askedAt)}`,
    `Reviewed: ${formatDate(curatedAt)}`,
    "",
    "Verdict: Verified. The concierge's answer was checked by the expert panel " +
      "and confirmed accurate. It will now be treated as a trusted answer if " +
      "this question comes up again.",
  ].join("\n");
}

/** Called from the expert panel. Returns null if the entry no longer exists. */
export function curateEntry(id: string): CurationEntry | null {
  const entries = loadQueue();
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return null;

  const curatedAt = new Date().toISOString();
  const updated: CurationEntry = {
    ...entries[index],
    status: "curated",
    curatedAt,
    report: generateReport(entries[index], curatedAt),
  };
  entries[index] = updated;
  saveQueue(entries);
  return updated;
}

/** Called when a follow-up refines an answer already in the queue (e.g. "give
 * me a shorter version") — keeps the same entry and original question instead
 * of queuing the follow-up's own text as an unrelated new question. A
 * previously curated entry reverts to uncurated, since its verified report
 * no longer matches the answer now shown. Returns null if the entry no
 * longer exists. */
export function updateEntryAnswer(id: string, answer: string): CurationEntry | null {
  const entries = loadQueue();
  const index = entries.findIndex((e) => e.id === id);
  if (index === -1) return null;

  const updated: CurationEntry = {
    ...entries[index],
    answer,
    status: "uncurated",
    curatedAt: undefined,
    report: undefined,
  };
  entries[index] = updated;
  saveQueue(entries);
  return updated;
}

/** Called from /my-questions. No-op if the entry no longer exists. */
export function removeEntry(id: string): void {
  const entries = loadQueue();
  saveQueue(entries.filter((e) => e.id !== id));
}

function isCurationStorageEvent(e: StorageEvent): boolean {
  return e.key === null || e.key === STORAGE_KEY;
}

/** Fires `callback` whenever the queue changes, in this tab or another one. */
export function subscribeToQueueChanges(callback: () => void): () => void {
  if (!isBrowser()) return () => {};
  function handleStorage(e: StorageEvent) {
    if (isCurationStorageEvent(e)) callback();
  }
  window.addEventListener("storage", handleStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

const EMPTY_QUEUE: CurationEntry[] = [];
let cachedRaw: string | null = null;
let cachedSnapshot: CurationEntry[] = EMPTY_QUEUE;

// useSyncExternalStore requires the same reference back when nothing changed,
// but loadQueue() parses fresh JSON every call — so cache by the raw string.
function readSnapshot(): CurationEntry[] {
  if (!isBrowser()) return EMPTY_QUEUE;
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }
  if (raw === cachedRaw) return cachedSnapshot;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedSnapshot = Array.isArray(parsed) ? parsed : EMPTY_QUEUE;
  } catch {
    cachedSnapshot = EMPTY_QUEUE;
  }
  return cachedSnapshot;
}

function getServerSnapshot(): CurationEntry[] {
  return EMPTY_QUEUE;
}

/** Live view of the queue — re-renders the caller whenever it changes, anywhere. */
export function useCurationQueue(): CurationEntry[] {
  return useSyncExternalStore(subscribeToQueueChanges, readSnapshot, getServerSnapshot);
}
