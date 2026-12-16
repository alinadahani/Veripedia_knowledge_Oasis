"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

export type ChatMessage = {
  role: "user" | "assistant";
  text: string;
};

const WELCOME_MESSAGE =
  "Hi there! I'm the Concitor Concierge. Ask me anything about AI in private equity, and I'll find the answer in the Knowledge Oasis for you — sources included.";

interface ConciergeState {
  messages: ChatMessage[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMessage[]>>;
  draft: string;
  setDraft: (draft: string) => void;
  streaming: boolean;
  setStreaming: (streaming: boolean) => void;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  navigating: boolean;
  setNavigating: (navigating: boolean) => void;
}

const ConciergeStateContext = createContext<ConciergeState | null>(null);

// Lives in the root layout (outside every page) so the conversation survives
// client-side navigation between pages — e.g. when a matched question sends
// you from the landing page to its Oasis page mid-chat.
export function ConciergeProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", text: WELCOME_MESSAGE },
  ]);
  const [draft, setDraft] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [navigating, setNavigating] = useState(false);

  return (
    <ConciergeStateContext.Provider
      value={{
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
      }}
    >
      {children}
      <NavigatingOverlay navigating={navigating} />
    </ConciergeStateContext.Provider>
  );
}

export function useConcierge(): ConciergeState {
  const ctx = useContext(ConciergeStateContext);
  if (!ctx) throw new Error("useConcierge must be used within a ConciergeProvider");
  return ctx;
}

// Rendered once, in the persistent provider (not per-page), so it never
// unmounts across the navigation it is meant to smooth over — only its
// opacity transitions, which is what makes the fade read as continuous.
function NavigatingOverlay({ navigating }: { navigating: boolean }) {
  return (
    <div
      aria-hidden={!navigating}
      className={`fixed inset-0 z-[999] flex items-center justify-center bg-oasis-bg/75 backdrop-blur-[2px] transition-opacity duration-300 ${
        navigating ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
    >
      <div className="flex flex-col items-center gap-3">
        <span className="w-10 h-10 rounded-full border-[3px] border-oasis-line2 border-t-oasis-acc animate-spin" />
        <span className="font-medium text-[13.5px] text-oasis-ink2">Opening your answer…</span>
      </div>
    </div>
  );
}
