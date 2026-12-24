"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import ReactMarkdown, { type Components } from "react-markdown";
import { useConcierge, type ChatMessage } from "@/components/ConciergeContext";
import { CurationDot } from "@/components/CurationDot";
import { addToQueue, updateEntryAnswer } from "@/lib/curation";

// The model's answers use ordinary markdown (bold, lists, links) — these map
// each element to the bubble's existing look instead of react-markdown's
// unstyled defaults, so **bold** renders as bold rather than literal asterisks.
const markdownComponents: Components = {
  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="list-disc pl-5 mb-2 last:mb-0 space-y-0.5">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 last:mb-0 space-y-0.5">{children}</ol>,
  li: ({ children }) => <li>{children}</li>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-oasis-acc underline underline-offset-2">
      {children}
    </a>
  ),
  code: ({ children }) => (
    <code className="bg-oasis-surf px-1 py-0.5 rounded text-[13px] font-mono">{children}</code>
  ),
};

// Returns a promise that resolves once the transition has actually finished,
// so a caller that shows a loading state while it waits knows exactly when to
// clear it — instead of guessing with an arbitrary timeout.
// How many prior exchanges (user message + reply) ride along with each new
// question, so a follow-up like "give me a shorter version" still carries
// enough context to be understood — otherwise the server only ever sees the
// latest message in total isolation.
const HISTORY_EXCHANGES = 3;

function navigate(router: ReturnType<typeof useRouter>, href: string): Promise<void> {
  const doc = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };
  if (typeof doc.startViewTransition === "function") {
    return doc.startViewTransition(() => router.push(href)).finished;
  }
  router.push(href);
  return Promise.resolve();
}

function Orb() {
  const reduceMotion = useReducedMotion();
  return (
    <div
      className="w-[38px] h-[38px] rounded-full flex items-center justify-center shrink-0"
      style={{
        background: `radial-gradient(circle at 32% 30%, var(--oasis-acc), var(--oasis-orb-end))`,
        boxShadow: "0 0 0 3px var(--oasis-acc-soft)",
      }}
    >
      <motion.div
        className="w-[11px] h-[11px] rounded-full"
        style={{ background: "rgba(255,255,255,.92)", boxShadow: "0 0 10px rgba(255,255,255,.6)" }}
        animate={reduceMotion ? undefined : { scale: [1, 1.18, 1] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function AssistantBubble({
  text,
  curationStatus,
  matchedId,
  onOpenMatch,
}: {
  text: string;
  curationStatus?: ChatMessage["curationStatus"];
  matchedId?: string;
  onOpenMatch?: (id: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-start mb-2.5"
    >
      <div className="max-w-[90%] bg-oasis-surf2 text-oasis-ink border border-oasis-line rounded-tl-[3px] rounded-tr-[13px] rounded-br-[13px] rounded-bl-[13px] px-3.5 py-2.5 font-serif text-[14.5px] leading-[1.55] shadow-[0_1px_2px_rgba(40,30,20,.04)]">
        <ReactMarkdown components={markdownComponents}>{text}</ReactMarkdown>
      </div>
      {matchedId && onOpenMatch && (
        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => onOpenMatch(matchedId)}
          className="mt-1.5 ml-1 inline-flex items-center gap-1 font-medium text-[13px] text-oasis-acc cursor-pointer"
        >
          Open the full Oasis page →
        </motion.button>
      )}
      {curationStatus && (
        <div className="mt-1 ml-1 max-w-[90%]">
          <CurationDot status={curationStatus} />
          {curationStatus === "uncurated" && (
            <p className="mt-1 text-[12.5px] leading-[1.5] text-oasis-ink3">
              That&apos;s outside the Knowledge Oasis, so our expert panel will review it and
              write up a report — then it becomes a curated answer. Track it on{" "}
              <Link href="/my-questions" className="underline">
                My questions
              </Link>
              .
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}

function UserBubble({ text }: { text: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="flex justify-end mb-2.5"
    >
      <div className="max-w-[90%] bg-oasis-acc text-white rounded-tl-[13px] rounded-tr-[3px] rounded-br-[13px] rounded-bl-[13px] px-3.5 py-2.5 text-[14.5px] leading-[1.55] whitespace-pre-wrap">
        {text}
      </div>
    </motion.div>
  );
}

export function ConciergePanel({
  variant,
  currentQuestionId,
}: {
  variant: "landing" | "oasis";
  /** The question id this page is already showing, if any — skips a no-op navigation to itself. */
  currentQuestionId?: string;
}) {
  const router = useRouter();
  const {
    messages,
    setMessages,
    draft,
    setDraft,
    streaming,
    setStreaming,
    collapsed,
    setCollapsed,
    navigating,
    setNavigating,
    setPanelWidth,
  } = useConcierge();
  const threadRef = useRef<HTMLDivElement>(null);

  const isOasis = variant === "oasis";
  const width = isOasis ? "w-[382px]" : "w-[404px]";
  const name = isOasis ? "Concierge" : "Concitor Concierge";

  // So the navigating overlay (rendered above every page) knows how wide this
  // aside actually is right now, and can stop short of it instead of covering it.
  useEffect(() => {
    setPanelWidth(isOasis ? (collapsed ? 48 : 382) : 404);
  }, [isOasis, collapsed, setPanelWidth]);
  const status = navigating
    ? "Opening the full answer…"
    : streaming
      ? "Thinking…"
      : isOasis
        ? "Listening · text or voice"
        : "Online · Veripedia";

  function scrollToBottom() {
    requestAnimationFrame(() => {
      const el = threadRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }

  async function openMatch(id: string) {
    setNavigating(true);
    await navigate(router, `/oasis/${id}`);
    setNavigating(false);
  }

  async function send() {
    const question = draft.trim();
    if (!question || streaming || navigating) return;

    const history = messages.slice(-HISTORY_EXCHANGES * 2).map((m) => ({ role: m.role, text: m.text }));
    // messages always ends in an assistant turn (the welcome message, or a
    // prior reply) — captured before this call's own append, so it's the
    // reply this new message might be following up on.
    const previousAssistant = messages[messages.length - 1];

    setDraft("");
    setMessages((prev) => [...prev, { role: "user", text: question }, { role: "assistant", text: "" }]);
    setStreaming(true);
    scrollToBottom();

    try {
      const res = await fetch("/api/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, history }),
      });

      if (!res.ok || !res.body) {
        const errText = await res.text().catch(() => "");
        if (errText) console.error("Concierge API error:", res.status, errText);
        setMessages((prev) => {
          const next = [...prev];
          next[next.length - 1] = {
            role: "assistant",
            text: "Sorry, I hit a snag answering that — mind trying again in a moment?",
          };
          return next;
        });
        return;
      }

      const matchedId = res.headers.get("X-Oasis-Match-Id");
      const outOfScope = res.headers.get("X-Oasis-Out-Of-Scope") === "1";

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, text: last.text + chunk };
          return next;
        });
        scrollToBottom();
      }

      // Answers outside the Knowledge Oasis aren't pre-vetted the way the FAQ
      // set is — flag them for expert review instead of presenting them as final.
      // A decline for being out of scope isn't an answer at all, so it skips
      // review entirely rather than landing on /my-questions.
      if (!matchedId && !outOfScope && fullText.trim() && !fullText.includes("[error:")) {
        // A follow-up refining the still-open previous answer ("give me a
        // shorter version") updates that same entry instead of queuing its
        // own literal, context-free text as an unrelated new question.
        const continuesPrevious = res.headers.get("X-Oasis-Continues-Previous") === "1";
        const entry =
          (continuesPrevious &&
            previousAssistant.curationId &&
            updateEntryAnswer(previousAssistant.curationId, fullText)) ||
          addToQueue(question, fullText);
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, curationId: entry.id, curationStatus: entry.status };
          return next;
        });
      }

      // Don't navigate away on our own — just offer the full page. The person
      // asked a question and is reading an answer to it; whisking them off to
      // another screen without being asked is what made the chat feel "off".
      if (matchedId && matchedId !== currentQuestionId) {
        setMessages((prev) => {
          const next = [...prev];
          const last = next[next.length - 1];
          next[next.length - 1] = { ...last, matchedId };
          return next;
        });
      }
    } catch {
      setMessages((prev) => {
        const next = [...prev];
        next[next.length - 1] = {
          role: "assistant",
          text: "Hmm, I couldn't reach the concierge just now — mind trying again?",
        };
        return next;
      });
    } finally {
      setStreaming(false);
      setNavigating(false);
      scrollToBottom();
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  if (isOasis && collapsed) {
    return (
      <div className="w-12 shrink-0 bg-oasis-surf border-l border-oasis-line flex flex-col items-center">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="Open concierge"
          className="w-11 h-11 mt-2.5 mb-1 rounded-[10px] flex items-center justify-center text-oasis-ink2 font-medium text-base border border-oasis-line cursor-pointer"
        >
          «
        </button>
        <div className="mt-1.5">
          <Orb />
        </div>
      </div>
    );
  }

  return (
    <aside
      className={`${width} shrink-0 flex flex-col bg-oasis-surf border-l border-oasis-line`}
      style={!isOasis ? { boxShadow: "-12px 0 36px rgba(40,30,20,.06)" } : undefined}
    >
      <div className="flex items-center gap-2.5 px-5 py-4.5 border-b border-oasis-line2">
        <Orb />
        <div>
          <div className="font-semibold text-[14.5px] text-oasis-ink">{name}</div>
          <div className="flex items-center gap-1.5 font-medium text-[11.5px] text-oasis-ink3 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3fae6b] inline-block" />
            {status}
          </div>
        </div>
        {isOasis && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            title="Collapse concierge"
            className="w-[26px] h-[26px] rounded-[7px] flex items-center justify-center text-oasis-ink2 border border-oasis-line ml-auto shrink-0 cursor-pointer"
          >
            »
          </button>
        )}
      </div>

      <div ref={threadRef} className="flex-1 overflow-y-auto p-5">
        {messages.map((m, i) =>
          m.role === "assistant" ? (
            <AssistantBubble
              key={i}
              text={m.text || "…"}
              curationStatus={m.curationStatus}
              matchedId={m.matchedId}
              onOpenMatch={openMatch}
            />
          ) : (
            <UserBubble key={i} text={m.text} />
          ),
        )}
      </div>

      <div className="flex items-center gap-2 px-4.5 py-3.5 border-t border-oasis-line2">
        <div className="relative w-[38px] h-[38px] rounded-full border border-oasis-line bg-oasis-surf2 flex items-center justify-center shrink-0 opacity-50">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--oasis-ink2)" strokeWidth="1.7" strokeLinecap="round">
            <rect x="9" y="2.5" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0" />
            <line x1="12" y1="18" x2="12" y2="21.5" />
            <line x1="8.5" y1="21.5" x2="15.5" y2="21.5" />
          </svg>
        </div>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={streaming || navigating}
          placeholder="Ask the concierge…"
          className="flex-1 border-none outline-none bg-transparent text-[14px] text-oasis-ink placeholder:text-oasis-ink3 disabled:cursor-not-allowed"
        />
        <motion.button
          type="button"
          onClick={send}
          disabled={streaming || navigating || !draft.trim()}
          whileHover={draft.trim() ? { scale: 1.06 } : undefined}
          whileTap={draft.trim() ? { scale: 0.94 } : undefined}
          className="w-9 h-9 rounded-[10px] bg-oasis-acc text-white flex items-center justify-center font-semibold text-[17px] shrink-0 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          ↑
        </motion.button>
      </div>
    </aside>
  );
}
