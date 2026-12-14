import { en } from "../i18n/en.ts";
import { memory, type Activity, type Exploration } from "./exploration.ts";

const priority = ["monitor", "chrome"] as const;
// Probabilities apply after the first eligible reaction.
const rules = {
  rotate: 0.4,
  monitor: 0.5,
  chrome: 0.4,
  lampOff: 0.7,
  lampOn: 0.5,
  plant: 0.4,
  scramble: 0.5,
  rotateBurst: 1,
  lampBurst: 1,
  plantBurst: 1,
  scrambleBurst: 1,
  autoSolve: 1,
  manualSolve: 1,
} satisfies Record<keyof typeof en.chat.reactions, number>;

const reactionCooldown = 8000;

type Hint = typeof priority[number];
type Reaction = keyof typeof rules;
export type Comment =
  | { kind: "hint"; key: Hint }
  | { kind: "reaction"; key: Reaction; variant: string };

type History = { hints: string[]; last: Partial<Record<Reaction, string>> };
type Session = { reactionUntil: number };

function validHistory(value: unknown): value is History {
  const data = value as History;
  return Array.isArray(data?.hints) && data.hints.every((key) => typeof key === "string") &&
    !!data.last && typeof data.last === "object" && !Array.isArray(data.last) &&
    Object.entries(data.last).every(([key, variant]) => Object.hasOwn(rules, key) && typeof variant === "string");
}

function validSession(value: unknown): value is Session {
  const data = value as Session;
  return Number.isFinite(data?.reactionUntil);
}

export function createComments(now = Date.now, random = Math.random) {
  const history = memory<History>("localStorage", "comments", { hints: [], last: {} }, validHistory);
  const session = memory<Session>("sessionStorage", "session", { reactionUntil: 0 }, validSession);

  // Preserve the monitor and Chrome history when retiring older hints.
  const saved = history.value;
  const hints = priority.filter((key) => saved.hints.includes(key));
  if (hints.length !== saved.hints.length) history.save({ ...saved, hints });
  if ("hints" in session.value) session.save({ reactionUntil: session.value.reactionUntil });

  function hint(explored: Exploration): Comment | undefined {
    const saved = history.value;
    const key = priority.find((item) => !explored[item] && !saved.hints.includes(item));
    if (!key) return;

    history.save({ ...saved, hints: [...saved.hints, key] });
    return { kind: "hint", key };
  }

  function react(key: Reaction, explored?: Exploration): Comment | undefined {
    const { reactionUntil } = session.value;
    if (key !== "manualSolve" && now() < reactionUntil) return;
    const chance = rules[key];
    if (reactionUntil !== 0 && chance < 1 && random() >= chance) return;

    const saved = history.value;
    const choices = Object.keys(en.chat.reactions[key]).filter((id) => {
      if (key === "monitor" && id === "tab" && explored?.chrome) return false;
      return id !== saved.last[key];
    });
    const variant = choices[Math.floor(random() * choices.length)];
    history.save({ ...saved, last: { ...saved.last, [key]: variant } });
    session.save({ reactionUntil: now() + reactionCooldown });
    return { kind: "reaction", key, variant };
  }

  return { hint, react };
}

// A sustained burst gets one chance until the visitor pauses.
export function createTriggers(now = Date.now) {
  function burst(threshold: number, key: Reaction) {
    const times: number[] = [];
    let fired = false;
    return (single: Activity) => {
      const time = now();
      while (times.length && time - times[0] > 4000) times.shift();
      if (!times.length) fired = false;
      times.push(time);
      if (fired) return;
      if (times.length === threshold) {
        fired = true;
        return key;
      }
      // Lamp comments wait for the final switch state, even after a quick off/on.
      if (times.length === 1 || key === "lampBurst") return single;
    };
  }

  const lamp = burst(5, "lampBurst");
  const plant = burst(3, "plantBurst");
  const rotate = burst(3, "rotateBurst");
  const scramble = burst(3, "scrambleBurst");

  return (action: Activity): Reaction | undefined => {
    if (action === "lampOff" || action === "lampOn") return lamp(action);
    if (action === "plant") return plant(action);
    if (action === "rotate") return rotate(action);
    if (action === "scramble") return scramble(action);
    return action;
  };
}
