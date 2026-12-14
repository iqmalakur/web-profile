import { maskIdentity } from "../chat/identity.ts";
import { destinationIds } from "../chat/commands.ts";
import { isExploration, type Exploration } from "../chat/exploration.ts";
import { systemPrompt } from "./prompts.ts";
import { regionStatus } from "./regions.ts";
import type { Locale } from "../i18n/paths.ts";

type Environment = Record<string, string | undefined>;
type Turn = { question: string; answer: string };
type Payload = {
  lang: Locale;
  question: string;
  history: Turn[];
  active?: string;
  exploration?: Exploration;
};

// Best effort per warm instance. Use a platform rate limit for a shared quota.
const clients = new Map<string, { count: number; until: number }>();
function allowed(client: string) {
  const now = Date.now();
  const entry = clients.get(client);
  if (entry && entry.until > now) return ++entry.count <= 10;
  if (clients.size >= 1000) {
    for (const [key, value] of clients) if (value.until <= now) clients.delete(key);
    if (clients.size >= 1000) return false;
  }
  clients.set(client, { count: 1, until: now + 60000 });
  return true;
}

function validText(value: unknown, limit: number) {
  return typeof value === "string" && value.length <= limit && value.trim().length > 0;
}

function validQuestion(text: string) {
  // Masking can expand a short value into a longer placeholder.
  return validText(text, 3000) && text.replace(/\{[\w-]+\}/g, "_").length <= 500;
}

function valid(data: Payload) {
  return (data?.lang === "id" || data.lang === "en") &&
    validQuestion(data.question) && Array.isArray(data.history) && data.history.length <= 5 &&
    data.history.every((turn) => validQuestion(turn?.question) && validText(turn?.answer, 2400)) &&
    (data.exploration === undefined || isExploration(data.exploration));
}

// Only stream the answer, never provider metadata, reasoning or raw errors.
function answerStream(body: NonNullable<Response["body"]>) {
  let buffer = "";
  let finished = false;
  return body.pipeThrough(new TextDecoderStream()).pipeThrough(new TransformStream<string, Uint8Array>({
    transform(chunk, controller) {
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop()!;
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const event = JSON.parse(line.slice(5));
        if (event.error) throw new Error("Generation failed");
        const candidate = event.candidates?.[0];
        for (const part of candidate?.content?.parts ?? []) {
          if (part.text && !part.thought) controller.enqueue(new TextEncoder().encode(part.text));
        }
        if (candidate?.finishReason) finished = true;
      }
    },
    flush() {
      if (!finished) throw new Error("Incomplete response");
    },
  }));
}

export async function handleChat(request: Request, env: Environment, send = fetch) {
  const fail = (status: number) => new Response(null, { status });
  if (request.method !== "POST" && request.method !== "GET") return fail(405);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return fail(403);
  const region = env.VERCEL ? regionStatus(request.headers.get("x-vercel-ip-country")) : "available";
  const key = env.GEMINI_API_KEY?.trim();
  const model = env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const configured = !!key && /^[a-z0-9.-]+$/i.test(model);
  if (request.method === "GET") {
    const status = region === "available" && !configured ? "unavailable" : region;
    return Response.json({ status }, { headers: { "Cache-Control": "private, no-store" } });
  }
  if (region !== "available") return fail(403);
  if (!configured) return fail(503);
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return fail(415);
  if (Number(request.headers.get("content-length")) > 65536) return fail(413);

  let data: Payload;
  try {
    const raw = await request.text();
    if (raw.length > 65536) return fail(413);
    data = JSON.parse(raw);
    if (!valid(data)) return fail(400);
  } catch {
    return fail(400);
  }

  const message = (role: string, text: string) => ({ role, parts: [{ text: maskIdentity(text) }] });
  const contents = data.history.flatMap((turn) => [
    message("user", turn.question), message("model", turn.answer),
  ]);
  contents.push(message("user", data.question));
  const active = data.active && destinationIds.includes(data.active) ? data.active : undefined;
  const client = env.VERCEL ? request.headers.get("x-vercel-forwarded-for") : "local";
  if (!allowed(client || "unknown")) return fail(429);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`;
    const upstream = await send(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt(data.lang, active, data.exploration) }] },
        contents,
        generationConfig: { maxOutputTokens: 500, temperature: 0.3 },
      }),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(30000)]),
    });
    if (!upstream.ok || !upstream.body) return fail(upstream.status === 429 ? 429 : 502);
    return new Response(answerStream(upstream.body), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch {
    return fail(502);
  }
}
