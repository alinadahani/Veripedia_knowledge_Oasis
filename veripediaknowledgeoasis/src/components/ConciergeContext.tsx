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

  return (
    <ConciergeStateContext.Provider
      value={{ messages, setMessages, draft, setDraft, streaming, setStreaming, collapsed, setCollapsed }}
    >
      {children}
    </ConciergeStateContext.Provider>
  );
}

export function useConcierge(): ConciergeState {
  const ctx = useContext(ConciergeStateContext);
  if (!ctx) throw new Error("useConcierge must be used within a ConciergeProvider");
  return ctx;
}
