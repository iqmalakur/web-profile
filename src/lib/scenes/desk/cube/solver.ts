import type { Cubie } from "./model";
import type { Turn } from "./solve";

// One monitor owns one worker. The cube locks its controls during a solve.
export function createSolver() {
  let worker: Worker | undefined;
  let ready = false;
  let pending: ((moves: Turn[] | null) => void) | undefined;
  let timeout: number | undefined;

  function finish(moves: Turn[] | null) {
    window.clearTimeout(timeout);
    pending?.(moves);
    pending = undefined;
  }

  function stop() {
    window.removeEventListener("load", start);
    worker?.terminate();
    worker = undefined;
    ready = false;
    finish(null);
  }

  function start() {
    try {
      worker = new Worker(new URL("./solver.worker.ts", import.meta.url), { type: "module" });
      worker.onerror = worker.onmessageerror = stop;
      worker.onmessage = ({ data }: MessageEvent<"ready" | Turn[] | null>) => {
        if (data === "ready") ready = true;
        else if (data === null) stop();
        else finish(data);
      };
    } catch {
      stop();
    }
  }

  function mount() {
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return stop;
  }

  function solve(cubies: Cubie[]): Promise<Turn[] | null> | null {
    if (!ready || !worker || pending) return null;
    const active = worker;
    return new Promise((resolve) => {
      pending = resolve;
      timeout = window.setTimeout(stop, 2500);
      try {
        active.postMessage(cubies);
      } catch {
        stop();
      }
    });
  }

  return { mount, solve };
}
