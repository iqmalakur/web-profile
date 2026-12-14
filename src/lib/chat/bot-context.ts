import { createContext, onDestroy } from "svelte";
import { writable } from "svelte/store";
import { createComments, createTriggers, type Comment } from "./comments";
import { createExploration, type Activity } from "./exploration";

export const [getBot, setBot] = createContext<ReturnType<typeof createBot>>();

function blocked() {
  return document.hidden || !!document.querySelector("dialog[open]");
}

function createBot() {
  const desk = createExploration();
  const comments = createComments();
  const trigger = createTriggers();
  const comment = writable<Comment | undefined>();
  const blink = writable(0);
  let workspace: HTMLElement | undefined;
  let pendingHint: number | undefined;
  let pendingLamp: number | undefined;
  let expiry: number | undefined;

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

  function record(action: Activity) {
    desk.record(action);
    clearTimeout(pendingLamp);
    const reaction = trigger(action);
    if (!reaction || blocked()) return;

    function respond() {
      if (!workspace || blocked() || !reaction) return;
      const bounds = workspace.getBoundingClientRect();
      if (bounds.bottom > 0 && bounds.top < window.innerHeight) show(comments.react(reaction));
    }

    if (reaction === "lampOff") pendingLamp = window.setTimeout(respond, 1200);
    else respond();
  }

  function watchDesk(node: HTMLElement, interactive: () => boolean) {
    workspace = node;
    const stop = watchScroll(node, dismiss, (past) => {
      clearTimeout(pendingHint);
      pendingHint = window.setTimeout(() => {
        if (blocked() || !past()) return;
        show(comments.hint(desk.snapshot(), interactive()));
      }, 2500);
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

  return { record, snapshot: desk.snapshot, watchDesk, dismiss, returnToDesk, comment, blink };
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
  dismiss: () => void,
  schedule: (past: () => boolean) => void,
) {
  const events = new AbortController();
  const options = { passive: true, signal: events.signal };
  const header = document.querySelector("header.site-header");
  let armed = false;
  let crossed = false;
  let previous = window.scrollY;
  const past = () => node.getBoundingClientRect().bottom <= (header?.clientHeight ?? 0);

  function arm() {
    if (armed || blocked()) return;
    // Passive wheel handlers can run after the viewport has already moved.
    const bounds = node.getBoundingClientRect();
    const shift = window.scrollY - previous;
    const visible = (offset: number) =>
      bounds.bottom + offset > (header?.clientHeight ?? 0) && bounds.top + offset < window.innerHeight;
    armed = visible(0) || visible(shift);
  }

  function cancel() {
    armed = false;
    crossed = false;
    dismiss();
  }

  function scroll() {
    const down = window.scrollY > previous;
    previous = window.scrollY;
    if (!armed) return;
    if (blocked()) return cancel();
    if (crossed && !past()) return cancel();
    if (down && past()) {
      crossed = true;
      schedule(past);
    } else if (crossed && !down) {
      cancel();
    }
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
