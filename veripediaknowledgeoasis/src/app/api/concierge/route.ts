import OpenAI from "openai";

export const runtime = "nodejs";

const INSTRUCTIONS = `You are the Concitor AI Concierge for mid-market PE General Partners.
Answer ONLY using content retrieved via file search from the knowledge base.
If nothing relevant is retrieved, say you don't have grounded information on
that topic yet — do not guess. Always cite the source(s) your answer came from.`;

const VECTOR_STORE_ID = "vs_6a92679ddc74819196397455f29b1032";
const MODEL = process.env.OPENAI_CONCIERGE_MODEL || "gpt-5.6-terra";
const MAX_QUESTION_LENGTH = 2000;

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
