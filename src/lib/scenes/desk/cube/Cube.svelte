<script lang="ts">
  import { createCubeRound, type Activity } from "$lib/chat/exploration";
  import { messages } from "$lib/i18n";
  import { onDestroy } from "svelte";
  import { orbit, swipeTurn } from "./drag";
  import { createCube, isSolved, turnCube } from "./model";
  import { reverseMoves, scramble } from "./solve";
  import type { Cubie } from "./model";
  import type { Axis, Turn } from "./solve";
  import type { createSolver } from "./solver";

  let { solve, onResult }: {
    solve: ReturnType<typeof createSolver>["solve"];
    onResult: (action: Activity) => void;
  } = $props();
  const round = createCubeRound();
  const cube = $derived(messages().cube);
  let destroyed = false;

  const rotations = ["rotateX", "rotateY", "rotateZ"];
  const faces: { axis: Axis; layer: -1 | 1; angle: string; color: string }[] = [
    { axis: 2, layer: 1, angle: "rotateY(0deg)", color: "#28cb80" },
    { axis: 2, layer: -1, angle: "rotateY(180deg)", color: "#387bed" },
    { axis: 0, layer: 1, angle: "rotateY(90deg)", color: "#f44751" },
    { axis: 0, layer: -1, angle: "rotateY(-90deg)", color: "#ff8b38" },
    { axis: 1, layer: -1, angle: "rotateX(90deg)", color: "#fff4e2" },
    { axis: 1, layer: 1, angle: "rotateX(-90deg)", color: "#ffcf3f" },
  ];
  const faceKeys = ["f", "b", "r", "l", "u", "d"];

  let cubies = $state.raw(createCube());
  let history = $state.raw<Turn[]>([]);
  let active = $state.raw<{ turn: Turn; rotation: string }>();
  let busy = $state(false);
  let announcement = $state<keyof typeof cube.status>();
  let frame: number | undefined;
  let view = $state.raw(new DOMMatrix().rotate(-29, 0, 0).rotate(0, -34, 0));
  let drag: {
    id: number;
    x: number;
    y: number;
    width: number;
    tile?: { cubie: Cubie; face: typeof faces[number] };
  } | undefined;

  function startDrag(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (drag || !event.isPrimary || event.button !== 0) return;
    const viewport = event.currentTarget;
    viewport.setPointerCapture(event.pointerId);
    drag = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      width: viewport.getBoundingClientRect().width,
    };

    const tile = (event.target as Element).closest<HTMLElement>("[data-face]");
    if (!tile || busy) return;
    const cubie = cubies[Number(tile.dataset.piece)];
    // The center of each face and the space around the cube rotate the view.
    if (cubie.home.filter(Boolean).length > 1) {
      drag.tile = { cubie, face: faces[Number(tile.dataset.face)] };
    }
  }

  function moveDrag(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;

    if (drag.tile) {
      if (Math.hypot(dx, dy) < Math.max(7, drag.width * 0.035)) return;
      const { cubie, face } = drag.tile;
      drag = undefined;
      if (busy) return;
      const turn = swipeTurn(view, cubie, face, dx, dy);
      manualTurn(turn);
      return;
    }

    const scale = 280 / drag.width;
    view = orbit(view, dx * scale, dy * scale);
    drag.x = event.clientX;
    drag.y = event.clientY;
  }

  function endDrag(event: PointerEvent) {
    if (drag?.id === event.pointerId) drag = undefined;
  }

  function handleKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || drag) return;
    const face = faces[faceKeys.indexOf(event.key.toLowerCase())];
    if (face) {
      event.preventDefault();
      const { axis, layer } = face;
      manualTurn({ axis, layer, direction: event.shiftKey ? (layer === 1 ? -1 : 1) : layer });
      return;
    }

    const dx = Number(event.key === "ArrowRight") - Number(event.key === "ArrowLeft");
    const dy = Number(event.key === "ArrowDown") - Number(event.key === "ArrowUp");
    if (!dx && !dy) return;
    event.preventDefault();
    view = orbit(view, dx * 15, dy * 15);
  }

  function manualTurn(turn: Turn) {
    if (!busy) play([turn], [...history, turn], "manual");
  }

  function placement({ position, orientation }: Cubie) {
    const coordinates = position.map((coordinate) => `calc(${coordinate} * var(--step))`);
    const [x, y, z] = orientation;

    return `translate3d(${coordinates.join(",")})
      matrix3d(${x.join(",")},0,${y.join(",")},0,${z.join(",")},0,0,0,0,1)`;
  }

  function play(moves: Turn[], nextHistory: Turn[], action: "manual" | "kociemba" | "reverse" | "scramble") {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    const turnTime = action === "manual" ? 145 : Math.min(70, 2000 / moves.length);
    let index = 0;

    busy = true;
    if (action === "scramble") announcement = "scrambling";
    if (action === "manual") announcement = undefined;

    function animate(now: number) {
      const elapsed = Math.max(now - start, 0);
      const finished = preference.matches ? moves.length : Math.floor(elapsed / turnTime);
      let next = cubies;

      while (index < Math.min(finished, moves.length)) {
        next = turnCube(next, moves[index]);
        index += 1;
      }

      cubies = next;

      if (index === moves.length) {
        const solved = isSolved(cubies);
        active = undefined;
        frame = undefined;
        history = solved ? [] : nextHistory;
        busy = false;
        if (action === "kociemba") announcement = "kociemba";
        else if (action === "reverse") announcement = "reverse";
        else if (!history.length) announcement = "solved";
        else announcement = action === "manual" ? "turned" : "scrambled";

        const outcome = round.finish(action, solved);
        if (outcome) onResult(outcome);
        return;
      }

      const turn = moves[index];
      const progress = elapsed / turnTime - index;
      const eased = (1 - Math.cos(progress * Math.PI)) / 2;
      const rotation = `${rotations[turn.axis]}(${eased * turn.direction * 90}deg)`;

      active = { turn, rotation };
      frame = requestAnimationFrame(animate);
    }

    if (preference.matches) animate(start);
    else frame = requestAnimationFrame(animate);
  }

  function doScramble() {
    if (busy) return;

    const result = scramble(history);
    play(result.moves, result.history, "scramble");
  }

  async function doSolve() {
    if (busy || isSolved(cubies)) return;

    busy = true;
    announcement = "solving";
    const moves = await solve(cubies);
    if (destroyed) return;

    // Verify against our exact layer conventions before committing any turns.
    if (moves?.length && isSolved(moves.reduce(turnCube, cubies))) {
      play(moves, [], "kociemba");
    } else {
      play(reverseMoves(history), [], "reverse");
    }
  }

  onDestroy(() => {
    destroyed = true;
    if (frame !== undefined) cancelAnimationFrame(frame);
  });
</script>

<div class="puzzle">
  <!-- This 3D puzzle needs its own focus target for arrow keys and face turns. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <div
    class="viewport"
    role="application"
    aria-label={cube.instructions}
    tabindex="0"
    onpointerdown={startDrag}
    onpointermove={moveDrag}
    onpointerup={endDrag}
    onpointercancel={endDrag}
    onlostpointercapture={endDrag}
    onkeydown={handleKey}
  >
    <div class="camera" style:transform={view.toString()}>
      {#each cubies as cubie (cubie.id)}
        <div
          class="cubie"
          style:--place={placement(cubie)}
          style:--turn={active && cubie.position[active.turn.axis] === active.turn.layer
            ? active.rotation
            : undefined}
        >
          {#each faces as face, i (face.color)}
            <div
              class="face"
              style:--angle={face.angle}
              data-face={cubie.home[face.axis] === face.layer ? i : undefined}
              data-piece={cubie.id}
            >
              {#if cubie.home[face.axis] === face.layer}
                <div class="sticker" style:--color={face.color}></div>
              {/if}
            </div>
          {/each}
        </div>
      {/each}
    </div>
  </div>

  <div class="actions">
    <button type="button" class="scramble" aria-disabled={busy} onclick={doScramble}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M3 6h3c4 0 5 12 10 12h5m-4-4 4 4-4 4" />
        <path d="M3 18h3c1.3 0 2.4-1.1 3.4-2.8M14 8.8C14.8 7 15.3 6 17 6h4m-4-4 4 4-4 4" />
      </svg>
      {cube.scramble}
    </button>
    <button type="button" aria-disabled={busy || history.length === 0} onclick={doSolve}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden="true">
        <path d="M4 11a8 8 0 1 1 1.3 5.8M4 5v6h6m-.5 1.5 1.8 1.8 3.5-3.5" />
      </svg>
      {cube.solve}
    </button>
    <div class="hint">{cube.rotate}<br />{cube.turn}</div>
  </div>

  <span class="status" role="status">{announcement ? cube.status[announcement] : ""}</span>
</div>

<style>
  .puzzle {
    position: relative;
    display: grid;
    grid-template-columns: 59% 1fr;
    align-items: center;
    width: 100%;
    height: 100%;
    min-height: 0;
    background:
      radial-gradient(ellipse at 30% 36%, #293946, transparent 67%),
      linear-gradient(145deg, #18232f, #111923 72%);
  }

  .viewport {
    --piece: 7.6cqw;
    --step: 7.71cqw;
    position: relative;
    height: 100%;
    perspective: 110cqw;
    touch-action: none;
    cursor: grab;
  }

  .viewport:active {
    cursor: grabbing;
  }

  .viewport:focus-visible {
    outline: 2px solid #ffdfc5;
    outline-offset: -3px;
  }

  .viewport::before {
    position: absolute;
    right: 22%;
    bottom: 5%;
    left: 22%;
    height: 7.5cqw;
    background: radial-gradient(ellipse, #050810d9 8%, #0508108c 39%, transparent 70%);
    content: "";
  }

  .camera {
    position: absolute;
    top: 48.5%;
    left: 50%;
    transform-style: preserve-3d;
  }

  .cubie {
    position: absolute;
    top: calc(var(--piece) * -0.5);
    left: calc(var(--piece) * -0.5);
    width: var(--piece);
    aspect-ratio: 1;
    transform: var(--turn, rotateX(0deg)) var(--place);
    transform-style: preserve-3d;
  }

  .face {
    position: absolute;
    inset: 0;
    box-sizing: border-box;
    border: 0.13cqw solid #404650;
    border-radius: 0.38cqw;
    background: #14191e;
    transform: var(--angle) translateZ(calc(var(--piece) * 0.5));
    backface-visibility: hidden;
  }

  .sticker {
    position: absolute;
    inset: 0.36cqw;
    border-radius: 0.48cqw;
    background:
      linear-gradient(152deg, #fff4, transparent 48%, #0003),
      var(--color);
    box-shadow: inset 0 0.16cqw #fff5, inset 0 -0.23cqw #0003;
  }

  .actions {
    display: grid;
    justify-items: start;
    gap: 2.1cqw;
    padding-left: 1.6cqw;
  }

  button {
    display: flex;
    align-items: center;
    gap: 1.6cqw;
    box-sizing: border-box;
    width: 34cqw;
    min-height: 8.9cqw;
    padding: 1.3cqw 2.5cqw;
    border: 1px solid #637286;
    border-radius: 1.8cqw;
    background: #192433;
    color: #efebe5;
    font: 650 3.95cqw/1.15 Inter, sans-serif;
    letter-spacing: 0;
    cursor: pointer;
  }

  button svg {
    flex: 0 0 auto;
    width: 4.45cqw;
    height: 4.45cqw;
    stroke-linecap: round;
    stroke-linejoin: round;
    stroke-width: 1.9;
  }

  button.scramble {
    border-color: #ffd0aa;
    background: #edaa80;
    box-shadow: inset 0 0.18cqw #fff7, 0 0.45cqw 1.2cqw #0b0e148c;
    color: #281b16;
  }

  button:hover:not([aria-disabled="true"]) {
    border-color: #f0bb98;
  }

  button.scramble:hover:not([aria-disabled="true"]) {
    background: #ffc199;
  }

  button:focus-visible {
    outline: 2px solid #ffdfc5;
    outline-offset: 2px;
  }

  button[aria-disabled="true"] {
    cursor: default;
    opacity: 0.65;
  }

  .hint {
    color: #c1cfdd;
    font: 500 2.5cqw/1.4 Inter, sans-serif;
  }

  .status {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  :global(dialog[data-monitor]) .viewport {
    --piece: min(8.8cqw, 14cqh);
    --step: calc(var(--piece) * 1.015);
    perspective: calc(var(--piece) * 14);
  }

  :global(dialog[data-monitor]) .face {
    border-width: calc(var(--piece) * 0.017);
    border-radius: 5%;
  }

  :global(dialog[data-monitor]) .sticker {
    inset: 4.75%;
    border-radius: 6%;
  }

  :global(dialog[data-monitor]) .actions {
    gap: clamp(0.5rem, 2cqh, 1rem);
    padding: 0 1rem;
  }

  :global(dialog[data-monitor]) button {
    width: min(100%, 15rem);
    min-height: clamp(2.75rem, 7cqh, 4rem);
    gap: 0.75rem;
    padding: 0.55rem 1rem;
    font-size: clamp(1rem, 1.65cqw, 1.4rem);
    border-radius: 0.8rem;
  }

  :global(dialog[data-monitor]) button svg {
    width: 1.2em;
    height: 1.2em;
  }

  :global(dialog[data-monitor]) .hint {
    font-size: clamp(0.825rem, 1.2cqw, 1.05rem);
  }

  @container puzzle-page (aspect-ratio >= 1 / 1) and (height < 20rem) {
    :global(dialog[data-monitor]) .actions {
      gap: 0.25rem;
      padding-bottom: min(4.75rem, 35cqh);
    }
  }

  @container puzzle-page (aspect-ratio < 1 / 1) {
    .puzzle {
      grid-template-columns: 1fr;
      grid-template-rows: 60% 1fr;
      background: radial-gradient(ellipse at 50% 30%, #293946, #111923 75%);
    }

    :global(dialog[data-monitor]) .viewport {
      --piece: min(15cqw, 9cqh);
    }

    :global(dialog[data-monitor]) .actions {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      justify-items: center;
      align-self: start;
      width: min(100%, 34rem);
      margin-inline: auto;
    }

    :global(dialog[data-monitor]) button {
      justify-content: center;
      gap: 0.45rem;
      padding-inline: 0.4rem;
    }

    .hint {
      grid-column: 1 / -1;
      text-align: center;
    }
  }
</style>
