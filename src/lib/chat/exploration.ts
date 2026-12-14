const initial = {
  rotate: false,
  monitor: false,
  chrome: false,
  lamp: false,
  plant: false,
  scramble: false,
  autoSolve: false,
  manualSolve: false,
};

export type Exploration = typeof initial;
export type Activity = Exclude<keyof Exploration, "lamp"> | "lampOff" | "lampOn";

export function isExploration(value: unknown): value is Exploration {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;

  const fields = Object.entries(value);
  return fields.length === Object.keys(initial).length &&
    fields.every(([key, flag]) => Object.hasOwn(initial, key) && typeof flag === "boolean");
}

// Keep a per-layout copy for private browsing and storage quota failures.
export function memory<T>(
  scope: "localStorage" | "sessionStorage",
  name: string,
  fallback: T,
  valid: (value: unknown) => value is T,
) {
  const key = "akur-bot:" + name;
  let value = fallback;
  let storage: Storage | undefined;

  try {
    if (typeof window !== "undefined") storage = window[scope];
  } catch {
    // Storage access can be disabled even if the property exists.
  }

  return {
    get value() {
      if (!storage) return value;
      // Another tab may have recorded an action since this layout mounted.
      try {
        const raw = storage.getItem(key);
        const saved: unknown = raw && JSON.parse(raw);
        return valid(saved) ? saved : fallback;
      } catch {
        return value;
      }
    },
    save(next: T) {
      value = next;
      try {
        storage?.setItem(key, JSON.stringify(next));
      } catch {
        storage = undefined;
      }
    },
  };
}

export function createExploration() {
  const flags = memory("localStorage", "exploration", { ...initial }, isExploration);

  return {
    record(action: Activity) {
      const key = action === "lampOn" || action === "lampOff" ? "lamp" : action;
      const recorded = flags.value;
      if (recorded[key]) return recorded;
      const next = { ...recorded, [key]: true };
      flags.save(next);
      return next;
    },
    snapshot: () => ({ ...flags.value }),
  };
}

// Only a scramble in the current puzzle can qualify a manual win.
export function createCubeRound() {
  let scrambled = false;

  return {
    finish(action: "scramble" | "manual" | "reverse" | "kociemba", solved: boolean): Activity | undefined {
      if (action === "scramble") {
        scrambled = !solved;
        return "scramble";
      }
      if (!solved) return;

      const eligible = scrambled;
      scrambled = false;
      if (action !== "manual") return "autoSolve";
      if (eligible) return "manualSolve";
    },
  };
}
