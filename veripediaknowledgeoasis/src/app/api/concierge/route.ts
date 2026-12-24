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
pick something.`;

const VECTOR_STORE_ID = "vs_6a92679ddc74819196397455f29b1032";
const MODEL = process.env.OPENAI_CONCIERGE_MODEL || "gpt-5.6-terra";
const MAX_QUESTION_LENGTH = 2000;

/**
 * Checks the user's message against the 50 known Oasis questions, matching on
 * each question's actual content rather than its exact wording. Returns the
 * matched id, or null if nothing matched (or the check itself failed) — in
 * either case the caller falls back to the normal file-search answer.
 */
async function findMatchingQuestionId(client: OpenAI, question: string): Promise<string | null> {
  const all = getAllQuestions();
  const ids = all.map((q) => q.id);
  const list = all
    .map((q) => `${q.id}: ${q.question}\n   Covers: ${q.quick_answer}`)
    .join("\n");

  try {
    const result = await client.responses.create({
      model: MODEL,
      instructions: MATCH_INSTRUCTIONS,
      input: `User message: ${question}\n\nKnowledge Oasis questions:\n${list}`,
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
            },
            required: ["matched_id"],
            additionalProperties: false,
          },
          strict: true,
        },
      },
    });

    const parsed = JSON.parse(result.output_text) as { matched_id: string };
    return parsed.matched_id !== "none" ? parsed.matched_id : null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let question: unknown;
  try {
    const body = await req.json();
    question = body?.question;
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

  const matchedId = await findMatchingQuestionId(client, question);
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

  let stream;
  try {
    stream = await client.responses.create({
      model: MODEL,
      instructions: INSTRUCTIONS,
      input: question,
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
    },
  });
}
