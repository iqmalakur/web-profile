import { en } from "../i18n/en.ts";
import { memory, type Activity, type Exploration } from "./exploration.ts";

const priority = ["rotate", "monitor", "chrome", "lamp", "plant"] as const;
const chances = {
  lampOff: 0.4,
  lampBurst: 0.85,
  plantBurst: 0.75,
  autoSolve: 0.8,
  manualSolve: 1,
};

type Hint = typeof priority[number];
type Reaction = keyof typeof chances;
export type Comment =
  | { kind: "hint"; key: Hint }
  | { kind: "reaction"; key: Reaction; variant: string };

type History = { hints: Hint[]; last: Partial<Record<Reaction, string>> };
type Session = { hint: boolean; reactions: Reaction[]; until: number };

function validHistory(value: unknown): value is History {
  const data = value as History;
  return Array.isArray(data?.hints) && data.hints.every((key) => priority.includes(key)) &&
    !!data.last && typeof data.last === "object" &&
    Object.entries(data.last).every(([key, variant]) => Object.hasOwn(chances, key) && typeof variant === "string");
}

function validSession(value: unknown): value is Session {
  const data = value as Session;
  return typeof data?.hint === "boolean" && Number.isFinite(data.until) &&
    Array.isArray(data.reactions) &&
    data.reactions.every((key) => typeof key === "string" && Object.hasOwn(chances, key));
}

export function createComments(now = Date.now, random = Math.random) {
  const history = memory<History>("localStorage", "comments", { hints: [], last: {} }, validHistory);
  const session = memory<Session>("sessionStorage", "session", {
    hint: false, reactions: [], until: 0,
  }, validSession);
  const cooldown = 45_000;

  function hint(explored: Exploration, interactive: boolean): Comment | undefined {
    const current = session.value;
    if (current.hint || now() < current.until) return;

    const saved = history.value;
    const key = priority.find((item) =>
      !explored[item] && !saved.hints.includes(item) &&
      (interactive || item === "monitor" || item === "chrome")
    );
    if (!key) return;

    history.save({ ...saved, hints: [...saved.hints, key] });
    session.save({ ...current, hint: true, until: now() + cooldown });
    return { kind: "hint", key };
  }

  function react(key: Reaction): Comment | undefined {
    const current = session.value;
    const { reactions, until } = current;
    if (reactions.includes(key)) return;
    const ordinary = reactions.filter((item) => item !== "manualSolve");
    if (key !== "manualSolve" && (now() < until || ordinary.length >= 2)) return;
    if (random() >= chances[key]) return;

    const saved = history.value;
    const choices = Object.keys(en.chat.reactions[key]).filter((id) => id !== saved.last[key]);
    const variant = choices[Math.floor(random() * choices.length)];
    history.save({ ...saved, last: { ...saved.last, [key]: variant } });
    session.save({ ...current, reactions: [...reactions, key], until: now() + cooldown });
    return { kind: "reaction", key, variant };
  }

  return { hint, react };
}

// A sustained burst gets one chance, even if the visitor keeps clicking.
export function createTriggers(now = Date.now) {
  const lamp: number[] = [];
  const plant: number[] = [];

  function count(times: number[]) {
    const time = now();
    while (times.length && time - times[0] > 4000) times.shift();
    times.push(time);
    return times.length;
  }

  return (action: Activity): Reaction | undefined => {
    if (action === "autoSolve" || action === "manualSolve") return action;
    if (action === "plant" && count(plant) === 3) return "plantBurst";
    if (action === "lampOff" || action === "lampOn") {
      const clicks = count(lamp);
      if (clicks === 5) return "lampBurst";
      if (clicks === 1 && action === "lampOff") return "lampOff";
    }
  };
}
