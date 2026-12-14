<script lang="ts">
  import { getBot } from "$lib/chat/bot-context";
  import { messages } from "$lib/i18n";
  import { onMount, tick } from "svelte";
  import Cube from "./cube/Cube.svelte";
  import { createSolver } from "./cube/solver";
  import Editor from "./Editor.svelte";
  import Taskbar from "./Taskbar.svelte";

  let { focused, onFocus }: {
    focused: boolean;
    onFocus: (active: boolean) => void;
  } = $props();

  const bot = getBot();
  type App = "code" | "chrome";
  let active = $state<App>("code");
  let opened = $state(false);
  let windowPane: HTMLDivElement;
  const solver = createSolver();
  onMount(solver.mount);

  function select(app: App) {
    const activating = !focused;
    const openingChrome = app === "chrome" && active !== "chrome";
    if (app === "chrome") opened = true;
    active = app;
    onFocus(true);

    if (activating) bot.record("monitor");
    if (openingChrome) bot.record("chrome");
  }

  async function enter(app: App) {
    select(app);
    await tick();
    windowPane.focus({ preventScroll: true });
  }

  const desk = $derived(messages().desk);
</script>

<div class="desktop" class:focused>
  <div
    bind:this={windowPane}
    class="window"
    tabindex="-1"
    role="group"
    aria-label={active === "code" ? desk.editor : desk.demo}
    inert={!focused}
  >
    <div class="app" hidden={active !== "code"}>
      <Editor openBrowser={() => enter("chrome")} />
    </div>
    {#if opened}
      <div class="app" hidden={active !== "chrome"}>
        <div class="address-bar">
          <span class="address">localhost:5173</span>
        </div>
        <div class="page">
          <Cube solve={solver.solve} />
        </div>
      </div>
    {/if}
  </div>

  {#if !focused}
    <button
      type="button"
      class="enlarge"
      aria-label={desk.enlarge}
      onclick={() => enter(active)}
    ></button>
  {:else}
    <button
      type="button"
      class="minimize"
      aria-label={desk.minimize}
      onclick={() => onFocus(false)}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
        <path d="M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6" stroke="currentColor" stroke-width="2" />
      </svg>
    </button>
  {/if}
  <div data-monitor-control>
    <Taskbar {active} onSelect={select} />
  </div>
</div>

<style>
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
    width: 7cqw;
    height: 6cqw;
    cursor: zoom-out;
  }

  .minimize:hover {
    background: #ffffff20;
  }

  .minimize svg {
    width: 3.3cqw;
    height: 3.3cqw;
  }

  @media (max-width: 35rem) {
    .desktop {
      --ui-scale: 0.95;
    }

    .focused {
      transform: scale(1.15);
    }
  }
</style>
