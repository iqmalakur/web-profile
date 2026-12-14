import { destinationLink, type Link } from "./commands.ts";
import { isExploration, type Exploration } from "./exploration.ts";
import { maskIdentity, restoreIdentity } from "./identity.ts";
import type { Locale } from "../i18n/paths.ts";

export type Availability = "available" | "restricted" | "unknown" | "unavailable";
export type Turn = { question: string; answer: string; links?: Link[]; remote?: boolean };

export async function availability(): Promise<Availability> {
  try {
    const response = await fetch("/api/chat", {
      cache: "no-store", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return "unknown";
    const { status } = await response.json();
    if (status === "available" || status === "restricted" || status === "unavailable") return status;
  } catch {
    // A missing status is not proof that the visitor's country is restricted.
  }
  return "unknown";
}

export function chatPayload(
  question: string,
  turns: Turn[],
  lang: Locale,
  active?: string,
  exploration?: Exploration,
) {
  const history = turns.filter((turn) => turn.remote).slice(-5).map((turn) => ({
    question: maskIdentity(turn.question),
    answer: maskIdentity(turn.answer).slice(0, 2400),
  }));

  return {
    question: maskIdentity(question),
    history,
    lang,
    active,
    ...(isExploration(exploration) ? { exploration: { ...exploration } } : {}),
  };
}

// Link targets are IDs in the site's own directory. Never turn model text into an arbitrary URL.
export function parseAnswer(raw: string, lang: Locale, streaming = false) {
  const links = new Map<string, Link>();
  const visible = raw.replace(/\[\[go:([^\]\n]*)\]\]/g, (_, id: string) => {
    const link = destinationLink(id, lang);
    if (link) links.set(id, link);
    return "";
  });
  // A chunk can end in the middle of a placeholder or navigation marker.
  const text = streaming ? visible.replace(/(?:\{[\w-]*|\[\[[^\]\n]*\]?|\[)$/, "") : visible;
  return { answer: restoreIdentity(text.trim(), lang), links: [...links.values()] };
}
