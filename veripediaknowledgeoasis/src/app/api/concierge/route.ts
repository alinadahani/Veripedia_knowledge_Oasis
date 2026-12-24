import OpenAI from "openai";
import { getAllQuestions, getQuestionById } from "@/lib/faq";

export const runtime = "nodejs";

const INSTRUCTIONS = `You are the Concitor AI Concierge for mid-market PE General Partners.
Be warm, direct, and conversational — like a sharp, approachable colleague, not a formal
report. Prefer the Knowledge Oasis: answer from content retrieved via file search whenever
it's relevant. If file search finds nothing relevant, search the web instead and give a real,
current answer from those results — don't refuse or guess blindly just because it's outside
the Knowledge Oasis. Always cite the source(s) your answer came from, whichever tool it came
from.`;

const MATCH_INSTRUCTIONS = `You match a user's message against a fixed list of Knowledge Oasis
FAQ questions, each shown with a one-line summary of what it actually covers. Return the id of
the single question whose content most directly answers what the user is asking — match on
topic and substance, not on wording. The user's phrasing can be completely different from the
question's as long as the underlying thing they want to know is the same one that question
covers. If the message spans several of these topics at once, is only tangentially related to
any of them, or is general chit-chat, return "none". Never guess a close-but-wrong id just to
pick something.

The message may be a short follow-up to the conversation shown before it ("give me a shorter
version", "what about EQT instead", "expand on that") rather than a self-contained question —
read it in that context rather than judging it in isolation.

You also decide whether the message is in scope at all: the Concitor Concierge only covers AI
in mid-market private equity — deal sourcing, portfolio company operations, LP communication,
AI strategy and the like. Set in_domain to true for anything in that space, whether or not it
matches one of the listed questions. Set it to false only for things clearly unrelated to that
domain — general trivia, current events, weather, sports, personal topics, and so on.

Finally, decide whether this message continues the single most recent exchange shown above —
asking for the same underlying answer restated, shortened, expanded, clarified, or reformatted
— rather than asking something new and distinct, even if still on topic. Set continues_previous
to true only in that narrow case. If there is no prior conversation shown, it must be false.`;

const VECTOR_STORE_ID = "vs_6a92679ddc74819196397455f29b1032";
const MODEL = process.env.OPENAI_CONCIERGE_MODEL || "gpt-5.6-terra";
const MAX_QUESTION_LENGTH = 2000;
const MAX_HISTORY_TURNS = 6;

interface HistoryTurn {
  role: "user" | "assistant";
  text: string;
}

interface Classification {
  /** The matched Knowledge Oasis question id, or null if none matched. */
  matchedId: string | null;
  /** Whether the message is about AI-in-PE at all, matched or not. */
  inDomain: boolean;
  /** Whether this refines the previous exchange rather than asking something new. */
  continuesPrevious: boolean;
}

/** Keeps only well-formed turns, most-recent `MAX_HISTORY_TURNS`. Never throws —
 * a malformed history from the client just means less context, not a failed request. */
function sanitizeHistory(raw: unknown): HistoryTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns = raw.filter(
    (t): t is HistoryTurn =>
      !!t &&
      typeof t === "object" &&
      (t.role === "user" || t.role === "assistant") &&
      typeof t.text === "string" &&
      t.text.length > 0 &&
      t.text.length <= MAX_QUESTION_LENGTH,
  );
  return turns.slice(-MAX_HISTORY_TURNS);
}

function formatHistoryForClassifier(history: HistoryTurn[]): string {
  if (history.length === 0) return "";
  const transcript = history
    .map((t) => `${t.role === "user" ? "User" : "Assistant"}: ${t.text}`)
    .join("\n");
  return `Recent conversation:\n${transcript}\n\n`;
}

/**
 * Classifies the user's message in one pass: whether it matches one of the 50
 * known Oasis questions (on content, not wording), and whether it's in scope
 * for this concierge at all. Fails open on error — both a classifier hiccup
 * and an honest "none"/true both fall through to the normal answer path, so
 * an internal failure here never wrongly blocks a legitimate question.
 */
async function classifyQuestion(
  client: OpenAI,
  question: string,
  history: HistoryTurn[],
): Promise<Classification> {
  const all = getAllQuestions();
  const ids = all.map((q) => q.id);
  const list = all
    .map((q) => `${q.id}: ${q.question}\n   Covers: ${q.quick_answer}`)
    .join("\n");

  try {
    const result = await client.responses.create({
      model: MODEL,
      instructions: MATCH_INSTRUCTIONS,
      input: `${formatHistoryForClassifier(history)}New message: ${question}\n\nKnowledge Oasis questions:\n${list}`,
      text: {
        format: {
          type: "json_schema",
          name: "oasis_match",
          schema: {
            type: "object",
            properties: {
              matched_id: {
                type: "string",
                enum: [...ids, "none"],
                description:
                  'The id of the Knowledge Oasis question this message clearly asks, or "none".',
              },
              in_domain: {
                type: "boolean",
                description:
                  "Whether the message is about AI in private equity at all, regardless of whether it matches a listed question.",
              },
              continues_previous: {
                type: "boolean",
                description:
                  "Whether this message asks for the same underlying answer as the immediately " +
                  "preceding exchange, just restated/shortened/expanded/reformatted, rather than " +
                  "a new and distinct question. Always false if there's no prior exchange shown.",
              },
            },
            required: ["matched_id", "in_domain", "continues_previous"],
            additionalProperties: false,
          },
          strict: true,
        },
      },
    });

    const parsed = JSON.parse(result.output_text) as {
      matched_id: string;
      in_domain: boolean;
      continues_previous: boolean;
    };
    return {
      matchedId: parsed.matched_id !== "none" ? parsed.matched_id : null,
      inDomain: parsed.in_domain,
      continuesPrevious: parsed.continues_previous,
    };
  } catch {
    return { matchedId: null, inDomain: true, continuesPrevious: false };
  }
}

export async function POST(req: Request) {
  let question: unknown;
  let history: HistoryTurn[];
  try {
    const body = await req.json();
    question = body?.question;
    history = sanitizeHistory(body?.history);
  } catch {
    return new Response("Invalid JSON body", { status: 400 });
  }

  if (typeof question !== "string" || !question.trim()) {
    return new Response("Missing 'question' string", { status: 400 });
  }
  if (question.length > MAX_QUESTION_LENGTH) {
    return new Response(`Question too long (max ${MAX_QUESTION_LENGTH} chars)`, {
      status: 400,
    });
  }

  if (!process.env.OPENAI_API_KEY) {
    return new Response("Server is missing OPENAI_API_KEY", { status: 500 });
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const { matchedId, inDomain, continuesPrevious } = await classifyQuestion(client, question, history);
  if (matchedId) {
    const match = getQuestionById(matchedId);
    if (match) {
      const text = `${match.question.quick_answer}\n\nThat's the short version — there's a complete write-up waiting for you in the Oasis, with the bigger picture, pros & cons, and sources: "${match.question.question}".`;
      return new Response(text, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Oasis-Match-Id": matchedId,
        },
      });
    }
  }

  if (!inDomain) {
    const text = `That's outside what I cover — I'm built specifically for AI-in-private-equity questions: deal sourcing, portco readiness, LP communication, and the like. Try me again with something in that space!`;
    return new Response(text, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Oasis-Out-Of-Scope": "1",
      },
    });
  }

  let stream;
  try {
    stream = await client.responses.create({
      model: MODEL,
      instructions: INSTRUCTIONS,
      input: [
        ...history.map((t) => ({ role: t.role, content: t.text })),
        { role: "user" as const, content: question },
      ],
      tools: [
        {
          type: "file_search",
          vector_store_ids: [VECTOR_STORE_ID],
        },
        { type: "web_search" },
      ],
      stream: true,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error contacting OpenAI";
    return new Response(message, { status: 502 });
  }

  const encoder = new TextEncoder();

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (event.type === "response.output_text.delta") {
            controller.enqueue(encoder.encode(event.delta));
          } else if (event.type === "error") {
            controller.enqueue(encoder.encode(`\n\n[error: ${event.message}]`));
          } else if (event.type === "response.failed") {
            const message = event.response.error?.message || "The model failed to respond.";
            controller.enqueue(encoder.encode(`\n\n[error: ${message}]`));
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "stream interrupted";
        controller.enqueue(encoder.encode(`\n\n[error: ${message}]`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      ...(continuesPrevious ? { "X-Oasis-Continues-Previous": "1" } : {}),
    },
  });
}
