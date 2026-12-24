import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addToQueue,
  curateEntry,
  loadQueue,
  removeEntry,
  subscribeToQueueChanges,
  updateEntryAnswer,
} from "@/lib/curation";

// vitest's default environment is node, so there's no real localStorage/window —
// curation.ts falls back to no-ops without one. Stub just enough of both to
// exercise the real save/load path.
function installMockWindow() {
  const store = new Map<string, string>();
  // A real EventTarget so addEventListener/dispatchEvent behave like a browser's
  // window — subscribeToQueueChanges relies on both.
  class MockWindow extends EventTarget {
    localStorage = {
      getItem: (k: string) => (store.has(k) ? (store.get(k) as string) : null),
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    };
    crypto = { randomUUID: () => `uuid-${Math.random().toString(36).slice(2)}` };
  }
  vi.stubGlobal("window", new MockWindow());
}

beforeEach(() => installMockWindow());
afterEach(() => vi.unstubAllGlobals());

describe("addToQueue / loadQueue", () => {
  it("adds a new entry as uncurated, most-recent first", () => {
    addToQueue("first question", "first answer");
    const second = addToQueue("second question", "second answer");

    const queue = loadQueue();
    expect(queue).toHaveLength(2);
    expect(queue[0]).toEqual(second);
    expect(queue[0].status).toBe("uncurated");
    expect(queue[0].report).toBeUndefined();
    expect(queue[1].question).toBe("first question");
  });

  it("returns [] without a window (SSR-safe)", () => {
    vi.unstubAllGlobals();
    expect(loadQueue()).toEqual([]);
  });

  it("re-asking the same question returns the existing entry instead of duplicating it", () => {
    const first = addToQueue("What's a realistic AI ROI timeline?", "12-18 months.");
    const second = addToQueue("What's a realistic AI ROI timeline?", "a different answer");

    expect(second.id).toBe(first.id);
    expect(loadQueue()).toHaveLength(1);
  });

  it("treats questions as the same regardless of casing or surrounding whitespace", () => {
    const first = addToQueue("What's a realistic AI ROI timeline?", "12-18 months.");
    const second = addToQueue("  what's a realistic ai roi timeline?  ", "a different answer");

    expect(second.id).toBe(first.id);
    expect(loadQueue()).toHaveLength(1);
  });

  it("re-asking an already-curated question keeps returning it as curated, not a fresh duplicate", () => {
    const first = addToQueue("Why is the sky blue?", "Rayleigh scattering.");
    curateEntry(first.id);

    const second = addToQueue("Why is the sky blue?", "a different answer");

    expect(second.id).toBe(first.id);
    expect(second.status).toBe("curated");
    expect(loadQueue()).toHaveLength(1);
  });
});

describe("curateEntry", () => {
  it("marks an entry curated and writes a report mentioning the question", () => {
    const entry = addToQueue("Why is the sky blue?", "Rayleigh scattering.");

    const updated = curateEntry(entry.id);

    expect(updated).not.toBeNull();
    expect(updated?.status).toBe("curated");
    expect(updated?.curatedAt).toBeTruthy();
    expect(updated?.report).toContain("Why is the sky blue?");

    const [persisted] = loadQueue();
    expect(persisted.status).toBe("curated");
    expect(persisted.report).toBe(updated?.report);
  });

  it("returns null for an id that doesn't exist", () => {
    expect(curateEntry("not-a-real-id")).toBeNull();
  });
});

describe("updateEntryAnswer", () => {
  it("replaces the answer in place, keeping the same id and question", () => {
    const entry = addToQueue("What AI moves has Carlyle made?", "the long version");

    const updated = updateEntryAnswer(entry.id, "the short version");

    expect(updated?.id).toBe(entry.id);
    expect(updated?.question).toBe("What AI moves has Carlyle made?");
    expect(updated?.answer).toBe("the short version");
    expect(loadQueue()).toHaveLength(1);
  });

  it("reverts an already-curated entry to uncurated and clears its report", () => {
    const entry = addToQueue("What AI moves has Carlyle made?", "the long version");
    curateEntry(entry.id);

    const updated = updateEntryAnswer(entry.id, "the short version");

    expect(updated?.status).toBe("uncurated");
    expect(updated?.curatedAt).toBeUndefined();
    expect(updated?.report).toBeUndefined();
  });

  it("returns null for an id that doesn't exist", () => {
    expect(updateEntryAnswer("not-a-real-id", "answer")).toBeNull();
  });
});

describe("removeEntry", () => {
  it("removes the matching entry and leaves the rest", () => {
    addToQueue("keep this one", "answer 1");
    const toRemove = addToQueue("remove this one", "answer 2");

    removeEntry(toRemove.id);

    const queue = loadQueue();
    expect(queue).toHaveLength(1);
    expect(queue[0].question).toBe("keep this one");
  });

  it("is a no-op for an id that doesn't exist", () => {
    addToQueue("q", "a");
    removeEntry("not-a-real-id");
    expect(loadQueue()).toHaveLength(1);
  });
});

describe("subscribeToQueueChanges", () => {
  it("fires on a same-tab write (addToQueue/curateEntry)", () => {
    const callback = vi.fn();
    const unsubscribe = subscribeToQueueChanges(callback);

    const entry = addToQueue("q", "a");
    expect(callback).toHaveBeenCalledTimes(1);

    curateEntry(entry.id);
    expect(callback).toHaveBeenCalledTimes(2);

    unsubscribe();
    addToQueue("another", "answer");
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it("fires on a matching cross-tab storage event, not an unrelated one", () => {
    const callback = vi.fn();
    subscribeToQueueChanges(callback);

    window.dispatchEvent(
      Object.assign(new Event("storage"), { key: "something-else" }) as StorageEvent,
    );
    expect(callback).not.toHaveBeenCalled();

    window.dispatchEvent(
      Object.assign(new Event("storage"), { key: "veripedia:curation-queue" }) as StorageEvent,
    );
    expect(callback).toHaveBeenCalledTimes(1);
  });
});
