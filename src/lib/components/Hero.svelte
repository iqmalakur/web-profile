<script lang="ts">
  import { gsap } from "gsap";
  import BrandLogo from "$lib/brand/BrandLogo.svelte";
  import { buildTimeline } from "$lib/brand/buildTimeline";
  import { timing } from "$lib/brand/timing";
  import { standardMotion } from "$lib/motion/ui";
  import HeroCircuit from "$lib/scenes/HeroCircuit.svelte";

  const introDelay = 0.5;
  const endHold = 1.2;
  let circuitProgress = $state(0);
  let heroTimeline = $state.raw<gsap.core.Timeline>();
  let paused = $state(false);

  function intro(node: HTMLElement) {
    return standardMotion(node, () => {
      const timeline = buildTimeline(gsap.timeline({ repeat: -1, yoyo: true }), node, introDelay);
      const circuitStart = introDelay + timing.arrowEnd;
      const circuit = { progress: 0 };

      timeline.to(circuit, {
        progress: 1,
        duration: timeline.duration() - circuitStart,
        ease: "none",
        onUpdate: () => { circuitProgress = circuit.progress; },
      }, circuitStart);

      // The yoyo plays this hold in both directions.
      timeline.to({}, { duration: endHold / 2 });
      heroTimeline = timeline;

      return () => {
        heroTimeline = undefined;
        paused = false;
        circuitProgress = 0;
      };
    });
  }

  function toggleAnimation() {
    if (!heroTimeline) return;

    paused = !paused;
    heroTimeline.paused(paused);
  }
</script>

<section class="hero" aria-labelledby="hero-heading">
  <div class="shell hero-inner">
    <div class="hero-copy">
      <p class="eyebrow"><span class="role-dot"></span> Software Engineer · Backend</p>
      <h1 id="hero-heading">Iqmal Akbar<br />Kurnia<span>.</span></h1>
      <p class="intro">I build web and mobile software with a focus on the systems behind it.</p>
      <div class="hero-actions">
        <a class="button primary" href="#work">View selected work <span aria-hidden="true">↓</span></a>
        <a class="text-link light" href="https://github.com/iqmalakur">GitHub <span aria-hidden="true">↗</span></a>
      </div>
    </div>

    <div class="art">
      <HeroCircuit progress={circuitProgress} />
      <div class="wordmark" use:intro>
        <BrandLogo />
      </div>
      {#if heroTimeline}
        <button
          class="motion-control"
          type="button"
          aria-label={paused ? "Play hero animation" : "Pause hero animation"}
          onclick={toggleAnimation}
        >
          <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true">
            <path d={paused ? "M5 3l12 7-12 7z" : "M5 3h3v14H5z M12 3h3v14h-3z"}></path>
          </svg>
        </button>
      {/if}
    </div>
  </div>
</section>

<style>
  .hero {
    position: relative;
    overflow: hidden;
    color: var(--paper);
    background: var(--ink);
  }

  .hero-inner {
    display: grid;
    grid-template-columns: 1.04fr 1fr;
    align-items: center;
    gap: clamp(1rem, 3vw, 2rem);
    min-height: clamp(33rem, 69vh, 45rem);
    padding-block: clamp(3rem, 5.5vw, 5.5rem);
  }

  .hero-copy {
    position: relative;
    z-index: 1;
  }

  .eyebrow {
    display: flex;
    align-items: center;
    gap: 0.65rem;
    color: var(--copper);
  }

  .role-dot {
    width: 0.46rem;
    height: 0.46rem;
    flex: 0 0 auto;
    border-radius: 50%;
    background: var(--copper);
    box-shadow: 0 0 0 4px #d18a6324;
  }

  h1 {
    margin: 1.15rem 0;
    font-size: clamp(3.4rem, 6.85vw, 7.25rem);
  }

  h1 span {
    color: var(--copper);
  }

  .intro {
    max-width: 32ch;
    margin: 0;
    color: var(--ash);
    font-size: clamp(1rem, 2vw, 1.28rem);
  }

  .hero-actions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem 1.45rem;
    margin-top: 1.85rem;
  }

  .art {
    position: relative;
    display: grid;
    place-items: center;
    aspect-ratio: 1.25;
    min-width: 0;
    isolation: isolate;
    border: 1px solid var(--dark-line);
    border-radius: var(--radius);
    overflow: hidden;
    background:
      radial-gradient(ellipse at 52% 48%, #362820 0%, transparent 69%),
      radial-gradient(#f3d5be24 1px, transparent 1px) 0 0 / 21px 21px,
      #1c1a18;
  }

  .wordmark {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 105%;
    color: var(--copper);
    pointer-events: none;
  }

  .motion-control {
    position: absolute;
    z-index: 2;
    top: 0.75rem;
    right: 0.75rem;
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    padding: 0;
    border: 1px solid var(--dark-line);
    border-radius: 50%;
    background: var(--ink);
    color: var(--ash);
    cursor: pointer;
  }

  .motion-control:hover {
    color: var(--copper);
    border-color: var(--copper);
  }

  @media (max-width: 53rem) {
    .hero-inner {
      grid-template-columns: 1fr;
      min-height: auto;
      gap: 2.25rem;
    }

    h1 {
      font-size: clamp(3.2rem, 10.8vw, 6rem);
    }

    .art {
      aspect-ratio: 1.65;
    }
  }
</style>
