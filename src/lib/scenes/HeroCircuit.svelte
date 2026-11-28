<script lang="ts">
  import { lazyScene } from "./lazy-scene";

  let { progress }: { progress: number } = $props();
  let seek = $state<(progress: number) => void>();

  async function load() {
    const { createHeroCircuit } = await import("./hero-circuit");

    return (host: HTMLElement) => {
      const circuit = createHeroCircuit(host);
      seek = circuit.seek;

      return () => {
        seek = undefined;
        circuit.destroy();
      };
    };
  }

  $effect(() => {
    seek?.(progress);
  });
</script>

<div class="circuit" class:ready={Boolean(seek)} aria-hidden="true">
  <svg viewBox="0 0 460 260" class="diagram" fill="none">
    <path d="M283 136 H341 L397 186 V204 L361 234 H88" stroke="#835940" />
    <path d="M88 234 L52 202 V57 H150 M341 136 L410 76 V57 H348" stroke="#5a4032" />
    <g fill="#b47a5b">
      <rect x="278" y="131" width="10" height="10" rx="2" transform="rotate(45 283 136)" />
      <rect x="392" y="199" width="10" height="10" rx="2" transform="rotate(45 397 204)" />
      <rect x="83" y="229" width="10" height="10" rx="2" transform="rotate(45 88 234)" />
    </g>
  </svg>
  <div class="canvas-host" use:lazyScene={load}></div>
  <div class="labels">Client <span>→</span> API <span>→</span> Storage</div>
</div>

<style>
  .circuit, .canvas-host, .diagram {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
  }

  .canvas-host :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .circuit.ready .diagram {
    visibility: hidden;
  }

  .labels {
    position: absolute;
    inset: auto 1rem 0.85rem;
    text-align: center;
    color: #c9ab98;
    font: 0.63rem var(--mono);
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .labels span {
    margin-inline: 0.3rem;
  }
</style>
