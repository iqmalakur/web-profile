import { createContext, onDestroy } from "svelte";
import { get, writable } from "svelte/store";
import { createComments, createTriggers, type Comment } from "./comments";
import { createExploration, type Activity } from "./exploration";

export const [getBot, setBot] = createContext<ReturnType<typeof createBot>>();

function blocked() {
  return document.hidden || !!document.querySelector("dialog[open]:not([data-monitor])");
}

function createBot() {
  const desk = createExploration();
  const comments = createComments();
  const trigger = createTriggers();
  const comment = writable<Comment | undefined>();
  const blink = writable(0);
  const monitor = writable<HTMLDialogElement | null>(null);
  let workspace: HTMLElement | undefined;
  let header: HTMLElement | null = null;
  let pendingHint: number | undefined;
  let pendingLamp: number | undefined;
  let expiry: number | undefined;

  function deskVisible() {
    const bounds = workspace?.getBoundingClientRect();
    return bounds && bounds.bottom > (header?.clientHeight ?? 0) && bounds.top < window.innerHeight;
  }

  function dismiss() {
    clearTimeout(pendingHint);
    clearTimeout(pendingLamp);
    clearTimeout(expiry);
    comment.set(undefined);
  }

  function show(next?: Comment) {
    if (!next) return;
    dismiss();
    comment.set(next);
    if (next.kind === "reaction") blink.update((count) => count + 1);
    expiry = window.setTimeout(dismiss, next.kind === "hint" ? 7000 : 4500);
  }

  function record(action: Activity, { silent = false } = {}) {
    if (action === "chrome") desk.record("monitor");
    const explored = desk.record(action);
    if (silent) return;
    clearTimeout(pendingLamp);
    if (blocked() || (!deskVisible() && !get(monitor)?.open)) return;
    const reaction = trigger(action);
    if (!reaction) return;

    if (reaction === "lampOff" || reaction === "lampOn") {
      pendingLamp = window.setTimeout(() => {
        if (!blocked() && deskVisible()) show(comments.react(reaction));
      }, 1200);
    } else {
      show(comments.react(reaction, explored));
    }
  }

  function watchDesk(node: HTMLElement) {
    workspace = node;
    header = document.querySelector("header.site-header");
    const stop = watchScroll(node, header, dismiss, (finishPass) => {
      clearTimeout(pendingHint);
      pendingHint = window.setTimeout(() => {
        if (!finishPass() || blocked()) return;
        show(comments.hint(desk.snapshot()));
      }, 1500);
    });

    return {
      destroy() {
        stop();
        dismiss();
        workspace = undefined;
      },
    };
  }

  function returnToDesk() {
    dismiss();
    workspace?.scrollIntoView({ block: "center" });
  }

  return { record, snapshot: desk.snapshot, watchDesk, dismiss, returnToDesk, comment, blink, monitor };
}

export function provideBot() {
  const bot = createBot();
  setBot(bot);
  onDestroy(bot.dismiss);
}

// Require an intentional scroll through the desk. SvelteKit also scrolls on
// links and history restoration, and the layout updates its hash on scroll.
function watchScroll(
  node: HTMLElement,
  header: HTMLElement | null,
  dismiss: () => void,
  schedule: (finishPass: () => boolean) => void,
) {
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const past = () => node.getBoundingClientRect().bottom <= (header?.clientHeight ?? 0);
  let armed = false;
  let below = past();
  let previous = window.scrollY;

  function arm() {
    if (armed || blocked()) return;
    // Passive wheel handlers can run after the viewport has already moved.
    const bounds = node.getBoundingClientRect();
    const shift = window.scrollY - previous;
    const visible = (offset: number) =>
      bounds.bottom + offset > (header?.clientHeight ?? 0) && bounds.top + offset < window.innerHeight;
    armed = visible(0) || visible(shift);
  }

  function finishPass() {
    armed = false;
    return past();
  }

  function cancel() {
    armed = false;
    dismiss();
  }

  function scroll() {
    const down = window.scrollY > previous;
    previous = window.scrollY;
    const wasBelow = below;
    below = past();
    // Never carry a desk reaction into the article or a hint back to the desk.
    if (below !== wasBelow) dismiss();
    if (!armed) return;
    if (blocked() || (wasBelow && !below)) return cancel();
    // A small scroll correction below the desk restarts the pause, not the whole pass.
    if (below && (down || wasBelow)) schedule(finishPass);
  }

  window.addEventListener("wheel", arm, options);
  window.addEventListener("touchmove", arm, options);
  window.addEventListener("pointerdown", (event) => {
    if (event.clientX >= document.documentElement.clientWidth) arm();
  }, options);
  window.addEventListener("keydown", (event) => {
    if (["ArrowDown", "PageDown", "End", " "].includes(event.key) && !event.defaultPrevented) arm();
  }, options);
  window.addEventListener("scroll", scroll, options);
  window.addEventListener("popstate", cancel, options);
  document.addEventListener("visibilitychange", cancel, options);
  document.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a[href]:not([hreflang])")) cancel();
  }, options);
  document.addEventListener("focusin", () => {
    if (blocked()) cancel();
  }, options);

  return () => events.abort();
}
