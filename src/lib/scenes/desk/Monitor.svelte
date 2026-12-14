<script lang="ts">
  import { getBot } from "$lib/chat/bot-context";
  import { messages } from "$lib/i18n";
  import { onDestroy, onMount, tick } from "svelte";
  import Cube from "./cube/Cube.svelte";
  import { createSolver } from "./cube/solver";
  import Editor from "./Editor.svelte";
  import Taskbar from "./Taskbar.svelte";

  let { onExplore }: { onExplore: () => void } = $props();

  const bot = getBot();
  const { monitor } = bot;
  let modal: HTMLDialogElement;
  let frame: HTMLDivElement;
  let desktop: HTMLDivElement;
  let zoom: Animation | undefined;
  let closing = $state(false);
  let opener: HTMLElement | null;
  type App = "code" | "chrome";
  let active = $state<App>("code");
  let opened = $state(false);
  let windowPane: HTMLDivElement;
  const solver = createSolver();
  onMount(solver.mount);
  onDestroy(() => {
    zoom?.cancel();
    monitor.set(null);
  });

  function deskTransform() {
    // Reuse the live WebGL projection, including the tilt after rotating the desk.
    const screen = modal.parentElement!;
    const stage = screen.parentElement!.getBoundingClientRect();
    const style = getComputedStyle(screen);
    const target = modal.getBoundingClientRect();
    const width = parseFloat(style.width);
    const height = parseFloat(style.height);
    const x = stage.left + parseFloat(style.left) - (target.left + target.width / 2);
    const y = stage.top + parseFloat(style.top) - (target.top + target.height / 2);

    // Undo the screen's centering translation before mapping the dialog to its plane.
    const projection = new DOMMatrix().translate(width / 2, height / 2)
      .multiply(new DOMMatrix(style.transform));
    return `translate(${x}px, ${y}px) ${projection} scale(${width / target.width}, ${height / target.height})`;
  }

  function animateZoom(opening: boolean) {
    // A quick Escape can reverse an entrance that is still in progress.
    const current = getComputedStyle(frame).transform;
    zoom?.cancel();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const desk = deskTransform();
    zoom = frame.animate(
      { transform: opening ? [desk, "none"] : [current, desk] },
      {
        duration: opening ? 420 : 320,
        easing: opening ? "cubic-bezier(.22,.8,.22,1)" : "cubic-bezier(.45,0,.3,1)",
        fill: opening ? "none" : "forwards",
      },
    );
    return zoom;
  }

  async function select(app: App) {
    if (closing) return;
    const activating = !modal.open;
    if (!activating && app === active) return;

    if (app === "chrome") opened = true;
    active = app;
    if (activating) {
      opener = desktop.querySelector(":focus") ?? desktop.querySelector(".enlarge");
      onExplore();
      bot.dismiss();
      // Move the live desktop so the editor and puzzle keep their state.
      frame.append(desktop);
      modal.showModal();
      animateZoom(true);
      $monitor = modal;
    }

    bot.record(app === "chrome" ? "chrome" : "monitor");
    await tick();
    windowPane.focus({ preventScroll: true });
  }

  function minimize(event: Event) {
    event.preventDefault();
    if (closing) return;
    closing = true;
    const animation = animateZoom(false);
    if (animation) animation.onfinish = closeMonitor;
    else closeMonitor();
  }

  function closeMonitor() {
    modal.before(desktop);
    modal.close();
  }

  async function backToDesk() {
    zoom?.cancel();
    closing = false;
    if (desktop.parentElement === frame) modal.before(desktop);
    $monitor = null;
    bot.dismiss();
    await tick();
    opener?.focus({ preventScroll: true });
  }

  const desk = $derived(messages().desk);
</script>

<div class="desktop" bind:this={desktop}>
  <div
    bind:this={windowPane}
    class="window"
    tabindex="-1"
    role="group"
    aria-label={active === "code" ? desk.editor : desk.demo}
    inert={!$monitor}
  >
    <div class="app" hidden={active !== "code"}>
      <Editor openBrowser={() => select("chrome")} />
    </div>
    {#if opened}
      <div class="app" hidden={active !== "chrome"}>
        <div class="address-bar">
          <span class="address">localhost:5173</span>
        </div>
        <div class="page">
          <Cube
            solve={solver.solve}
            onResult={(action) => bot.record(action, { silent: closing || !modal.open || active !== "chrome" })}
          />
        </div>
      </div>
    {/if}
  </div>

  <button
    type="button"
    class="enlarge"
    aria-haspopup="dialog"
    aria-label={desk.enlarge}
    hidden={!!$monitor}
    onclick={() => select(active)}
  ></button>
  <div data-monitor-control>
    <Taskbar {active} onSelect={select} />
  </div>
</div>

<dialog
  data-monitor
  bind:this={modal}
  class:closing
  closedby="any"
  onkeydown={(event) => { if (event.key === "Escape" && !event.defaultPrevented) minimize(event); }}
  oncancel={minimize}
  onclose={backToDesk}
  aria-label={desk.apps}
>
  <div class="frame" bind:this={frame}>
    <button type="button" class="minimize" aria-label={desk.back} title={desk.back} onclick={minimize}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
      </svg>
    </button>
  </div>
</dialog>

<style>
  :global(html:has(dialog[data-monitor][open])) {
    overflow: hidden;
    scrollbar-gutter: stable;
    background-color: #100d0b;
  }

  dialog {
    --monitor-bar: clamp(3rem, 6dvh, 4rem);
    --monitor-top: clamp(2.75rem, 5dvh, 3.5rem);
    position: fixed;
    inset: 0;
    width: 80vw;
    height: 80dvh;
    max-width: none;
    max-height: none;
    border: none;
    margin: auto;
    padding: 0;
    overflow: visible;
    background: transparent;
  }

  .frame {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: #181a20;
    border-radius: clamp(0.6rem, 1vw, 1rem);
    box-shadow: 0 0 0 1px #ffffff24, 0 1.5rem 5rem #0008;
  }

  dialog::backdrop {
    background: #100d0bc2;
    backdrop-filter: blur(5px);
  }

  @media (prefers-reduced-motion: no-preference) {
    dialog::backdrop {
      transition: opacity 300ms ease;
    }

    dialog.closing::backdrop {
      opacity: 0;
    }

    @starting-style {
      dialog[open]::backdrop {
        opacity: 0;
      }
    }
  }

  .desktop {
    /* Fit a larger desktop into the same projected monitor plane. */
    --ui-scale: 0.9;
    position: absolute;
    top: 50%;
    left: 50%;
    width: calc(100% / var(--ui-scale));
    height: calc(100% / var(--ui-scale));
    translate: -50% -50%;
    scale: var(--ui-scale);
    display: grid;
    grid-template-rows: minmax(0, 1fr) 9cqw;
    background: #181a20;
    color: #f4f5fa;
    border-radius: 1cqw;
    overflow: hidden;
    box-shadow: inset 0 0 0 1px #ffffff19;
  }

  :global(dialog[data-monitor]) .desktop {
    --ui-scale: 1;
    border-radius: 0;
    grid-template-rows: minmax(0, 1fr) var(--monitor-bar);
    container-type: inline-size;
  }

  .window, .app {
    min-width: 0;
    height: 100%;
  }

  .window:focus {
    outline: none;
  }

  .address-bar {
    display: flex;
    align-items: center;
    height: 6cqw;
    padding-inline: 1.6cqw 8cqw;
    background: #343742;
    font: 500 2.25cqw/1.65 Inter, sans-serif;
  }

  .address {
    width: 100%;
    padding-inline: 2.2cqw;
    border-radius: 4cqw;
    background: #191c23;
    color: #e1e7f0;
  }

  .page {
    height: calc(100% - 6cqw);
  }

  :global(dialog[data-monitor]) .address-bar {
    height: var(--monitor-top);
    padding: 0 calc(var(--monitor-top) + 0.5rem) 0 0.75rem;
    font-size: 0.9rem;
  }

  :global(dialog[data-monitor]) .address {
    padding-inline: 1rem;
  }

  :global(dialog[data-monitor]) .page {
    height: calc(100% - var(--monitor-top));
    container: puzzle-page / size;
  }

  button {
    position: absolute;
    padding: 0;
    border: 0;
    background: transparent;
    color: #d3dfed;
  }

  button:focus-visible {
    outline-offset: -2px;
  }

  .enlarge {
    inset: 0 0 9cqw;
    cursor: zoom-in;
  }

  .minimize {
    display: grid;
    place-items: center;
    top: 0;
    right: 0;
    z-index: 1;
    width: var(--monitor-top);
    height: var(--monitor-top);
    cursor: pointer;
  }

  .minimize:hover {
    background: #ffffff20;
  }

  @media (max-width: 35rem) {
    .desktop {
      --ui-scale: 0.95;
    }
  }
</style>
