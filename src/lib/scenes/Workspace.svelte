<script lang="ts">
  import { getBot } from "$lib/chat/bot-context";
  import { messages } from "$lib/i18n";
  import { lazyScene } from "./lazy-scene";
  import Monitor from "./desk/Monitor.svelte";
  import type { createWorkspace } from "./desk/workspace";

  const bot = getBot();
  const { watchDesk } = bot;
  let workspace = $state.raw<ReturnType<typeof createWorkspace>>();
  let screen: HTMLDivElement;
  let lamp: HTMLButtonElement;
  let plant: HTMLButtonElement;
  let focused = $state(false);
  let explored = $state(false);
  let lit = $state(true);
  let dragging = $state(false);

  async function load() {
    const { createWorkspace } = await import("./desk/workspace");

    return (host: HTMLElement) => {
      const scene = createWorkspace(host, { screen, lamp, plant });
      workspace = scene;
      if (focused) scene.focus(true);

      return () => {
        scene.destroy();
        workspace = undefined;
        focused = false;
        lit = true;
        screen.removeAttribute("style");
      };
    };
  }

  function setFocus(active: boolean) {
    if (focused === active) return;

    focused = active;
    if (active) explored = true;
    workspace?.focus(active);
  }

  function toggleLight() {
    if (!workspace) return;

    lit = !lit;
    workspace.illuminate(lit);
    bot.record(lit ? "lampOn" : "lampOff");
  }

  function activatePlant() {
    if (!workspace) return;

    workspace.rustle();
    bot.record("plant");
  }

  function rotateByArrow(delta: number) {
    if (!workspace) return;

    workspace.rotate(delta);
    bot.record("rotate");
  }

  function drag(node: HTMLElement) {
    const events = new AbortController();
    const options = { signal: events.signal };
    const threshold = 5;
    let pointer: number | undefined;
    let lastX = 0;
    let startX = 0;
    let startY = 0;
    let horizontalDrag = false;

    node.addEventListener("pointerdown", (event) => {
      if (!workspace || focused || !event.isPrimary || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest("[data-monitor-control]")) return;

      pointer = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      lastX = startX;
      horizontalDrag = false;
      dragging = false;
    }, options);

    node.addEventListener("pointermove", (event) => {
      if (pointer !== event.pointerId || !event.buttons) return;

      const delta = event.clientX - lastX;
      if (!dragging && Math.abs(delta) < threshold) return;

      dragging = true;
      if (!node.hasPointerCapture(event.pointerId)) node.setPointerCapture(event.pointerId);
      workspace?.rotate(delta * 2.5 / node.clientWidth);
      lastX = event.clientX;

      const distanceX = Math.abs(event.clientX - startX);
      const distanceY = Math.abs(event.clientY - startY);
      horizontalDrag ||= distanceX >= threshold && distanceX > distanceY;
    }, options);

    function end(event: PointerEvent) {
      if (pointer !== event.pointerId) return;
      pointer = undefined;
      dragging = false;
      if (event.type === "pointerup" && horizontalDrag) bot.record("rotate");
    }

    window.addEventListener("pointerup", end, options);
    window.addEventListener("pointercancel", end, options);
    return { destroy: () => events.abort() };
  }

  function handleKeys(event: KeyboardEvent) {
    if (event.key === "Escape" && focused) setFocus(false);
  }

  const desk = $derived(messages().desk);
</script>

<svelte:window onkeydown={handleKeys} />

<div class="workspace" class:ready={!!workspace} class:focused class:lit
  use:watchDesk={() => !!workspace && !focused}>
  <div class="stage" class:dragging use:drag>
    <div class="canvas-host" use:lazyScene={load} aria-hidden="true"></div>
    <div class="screen" bind:this={screen}>
      <Monitor {focused} onFocus={setFocus} />
    </div>
    {#if !explored}
      <div class="screen-hint" aria-hidden="true">
        <span class="mouse">{desk.clickScreen}</span>
        <span class="touch">{desk.tapScreen}</span>
        <svg viewBox="0 0 106 64" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
          <path
            pathLength="1"
            d="M4 11C25 1 59 5 57 25C55 43 29 40 34 24C40 6 81 6 98 58M81 51Q91 54 98 58Q98 50 101 41"
          />
        </svg>
      </div>
    {/if}
    <button
      class="lamp"
      type="button"
      hidden={!workspace || focused}
      bind:this={lamp}
      aria-label={desk.lamp}
      aria-pressed={lit}
      onclick={toggleLight}
    ></button>
    <button
      class="plant"
      type="button"
      hidden={!workspace || focused}
      bind:this={plant}
      aria-label={desk.plant}
      onpointerenter={() => workspace?.rustle()}
      onclick={activatePlant}
    ></button>
  </div>

  <div class="controls">
    {#if focused}
      <button type="button" onclick={() => setFocus(false)}>← {desk.back}</button>
    {:else if workspace}
      <button type="button" aria-label={desk.left} onclick={() => rotateByArrow(-0.2)}>←</button>
      <span class="mouse">{desk.drag}</span>
      <span class="touch">{desk.swipe}</span>
      <button type="button" aria-label={desk.right} onclick={() => rotateByArrow(0.2)}>→</button>
    {/if}
  </div>
</div>

<style>
  .workspace {
    user-select: none;
    -webkit-user-select: none;
  }

  .stage {
    position: relative;
    aspect-ratio: 1.45;
    container-type: inline-size;
    isolation: isolate;
  }

  .ready:not(.focused) .stage {
    touch-action: pan-y pinch-zoom;
    cursor: grab;
  }

  .canvas-host,
  .canvas-host :global(canvas) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .workspace:not(.ready):not(.focused) .canvas-host {
    background: url("/workspace.webp") center / contain no-repeat;
  }

  .stage::before {
    content: "";
    position: absolute;
    inset: 76% 3% 0;
    background: radial-gradient(ellipse, #080402ea, transparent 68%);
  }

  .screen {
    /* Match the monitor in the static render until WebGL takes over. */
    position: absolute;
    width: 100%;
    aspect-ratio: 16 / 9;
    container-type: inline-size;
    top: 31.4542%;
    left: 47.4598%;
    transform: translate(-50%, -50%) perspective(100cqw) matrix3d(
      .434229, -.038295, -.037038, 0,
      .013794, .45395, -.022628, 0,
      0, 0, 1, 0, 0, 0, 0, 1
    );
  }

  .workspace:not(.ready).focused .screen {
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%) scale(.824);
  }

  .screen-hint {
    position: absolute;
    bottom: 88%;
    left: 0;
    width: 28%;
    display: grid;
    justify-items: center;
    gap: 0.35em;
    color: var(--copper);
    font-size: clamp(0.825rem, 1.85cqw, 1.125rem);
    font-weight: 500;
    line-height: 1.3;
    white-space: nowrap;
    pointer-events: none;
  }

  .screen-hint span {
    transform: rotate(-6deg);
  }

  .screen-hint svg {
    justify-self: end;
    width: 11.5cqw;
    stroke-width: 2.6;
  }

  @container (max-width: 32rem) {
    .screen-hint {
      width: 46%;
    }

    .screen-hint svg {
      margin-right: 14cqw;
      width: 15cqw;
      stroke-width: 3.5;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .screen-hint path {
      stroke-dasharray: 1;
      animation: draw 0.8s ease-out 0.25s backwards;
    }
  }

  @keyframes draw {
    from { stroke-dashoffset: 1; }
  }

  button {
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  .plant, .lamp {
    position: absolute;
    transform: translate(-50%, -50%);
    border-radius: 50%;
  }

  .plant {
    width: 16%;
    height: 27%;
  }

  .lamp {
    width: 14%;
    height: 24%;
  }

  .lit .lamp::before {
    content: "";
    position: absolute;
    inset: -55%;
    background: radial-gradient(ellipse, #ffb15152, #ff8e301f 31%, transparent 68%);
    pointer-events: none;
  }

  .dragging, .dragging :global(*) {
    cursor: grabbing !important;
  }

  .controls {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 2.75rem;
    color: #bcb2a6;
    font-size: clamp(0.8rem, 1.05vw, 1.05rem);
  }

  .controls button {
    min-width: 2.75rem;
    min-height: 2.75rem;
    font-size: inherit;
  }

  .controls button:hover {
    color: var(--copper);
  }

  .touch {
    display: none;
  }

  @media (pointer: coarse) {
    .mouse {
      display: none;
    }

    .touch {
      display: inline;
    }
  }
</style>
