<script lang="ts">
  import { lazyScene } from "./lazy-scene";

  const steps = [
    { title: "Report an incident", body: "A community member submits a report tied to a location." },
    { title: "See reports on the map", body: "Incident markers show visitors where reports have been made." },
    { title: "Compare a route", body: "A route recommendation uses incident data to guide the trip." },
  ];

  let step = $state(0);
  let showStep = $state<((step: number) => void) | undefined>();

  async function load() {
    const { createTogetherSafe } = await import("./together-safe");

    return (host: HTMLElement) => {
      const scene = createTogetherSafe(host);
      showStep = scene.showStep;

      return () => {
        showStep = undefined;
        scene.destroy();
      };
    };
  }

  $effect(() => showStep?.(step));
</script>

<section class="scene" aria-labelledby="map-heading">
  <div class="scene-copy">
    <p class="eyebrow">TogetherSafe</p>
    <h2 id="map-heading">From report to route</h2>

    <div class="controls" aria-label="Explore the route example" role="group">
      {#each steps as item, index (item.title)}
        <button type="button" aria-pressed={step === index} onclick={() => { step = index; }}>
          {item.title}
        </button>
      {/each}
    </div>

    <p class="step-copy" aria-live="polite">{steps[step].body}</p>
  </div>

  <div class="scene-graphic" class:ready={Boolean(showStep)} aria-hidden="true">
    <svg class="diagram" viewBox="0 0 420 220" fill="none">
      <g stroke="#77736b" stroke-width="1.5">
        <path d="M35 150 L104 128 150 81 230 74 260 39" />
        <path d="M32 77 L95 91 158 132 243 158 366 144" />
        <path d="M63 50 L95 91 104 128 125 184 M150 81 L158 132 184 176" />
        <path d="M230 74 L271 105 321 69 366 72 M243 158 L271 105 260 39 M321 69 L342 106 366 144" />
      </g>
      <circle cx="158" cy="132" r="6" fill="#f08669" />
      {#if step >= 1}
        <circle cx="243" cy="158" r="6" fill="#e5c1a0" />
      {/if}
      {#if step === 2}
        <path d="M35 150 L104 128 95 91 150 81 230 74 271 105 321 69 366 72" stroke="#f1aa82" stroke-width="3" />
      {/if}
    </svg>
    <div class="canvas-host" use:lazyScene={load}></div>
  </div>
</section>

<style>
  .scene {
    display: grid;
    grid-template-columns: 1fr 1.1fr;
    margin-top: 2rem;
    border-radius: var(--radius);
    overflow: hidden;
    background: var(--ink);
    color: var(--paper);
  }

  .scene-copy {
    padding: clamp(1.4rem, 4vw, 3rem);
  }

  .eyebrow {
    color: var(--copper);
  }

  h2 {
    margin: 0.6rem 0 1rem;
    font-size: clamp(1.65rem, 4vw, 3rem);
  }

  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  button {
    padding: 0.5rem 0.7rem;
    border: 1px solid var(--dark-line);
    border-radius: 0.45rem;
    color: var(--paper);
    background: transparent;
    font-size: 0.86rem;
    cursor: pointer;
  }

  button[aria-pressed="true"] {
    background: var(--copper);
    color: var(--ink);
    border-color: var(--copper);
  }

  .step-copy {
    min-height: 3.5rem;
    max-width: 34ch;
    margin: 1rem 0 0;
    color: var(--ash);
  }

  .scene-graphic {
    position: relative;
    min-height: 16rem;
    background: radial-gradient(ellipse, #352920, transparent 72%);
  }

  .diagram, .canvas-host {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }

  .canvas-host :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .scene-graphic.ready .diagram {
    visibility: hidden;
  }

  @media (max-width: 47rem) {
    .scene {
      grid-template-columns: 1fr;
    }

    .scene-graphic {
      min-height: 13rem;
    }
  }
</style>
