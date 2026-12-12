<script lang="ts">
  import type { Project } from "$lib/content/projects";
  import { href, locale } from "$lib/i18n";
  import { cardMotion } from "$lib/motion/ui";

  let { project, featured = false }: { project: Project; featured?: boolean } = $props();
  const lang = $derived(locale());
</script>

<article class:featured class:panara={project.id === "panara"} data-reveal>
  <a href={href(`/projects/${project.id}`)} use:cardMotion>
    <div class="cover">
      <div class="cover-frame" data-card-reveal>
        <img
          src={project.cardImage ?? project.cover.src}
          alt={project.cover.alt[lang]}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>

    <div class="card-copy">
      {#if project.category}
        <p class="eyebrow">{project.category[lang]}</p>
      {/if}
      <h3>{project.name}</h3>
      <p>{project.summary[lang]}</p>
      <span class="arrow-circle" aria-hidden="true">↗</span>
    </div>
  </a>
</article>

<style>
  article {
    min-width: 0;
  }

  a {
    position: relative;
    display: grid;
    height: 100%;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--surface);
    overflow: clip;
  }

  a:hover, a:focus-visible {
    border-color: var(--rust);
  }

  .cover {
    display: grid;
    place-items: center;
    aspect-ratio: 1.65;
    overflow: hidden;
    background: var(--stage);
  }

  .cover-frame {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    min-height: 0;
  }

  .cover img {
    width: 83%;
    height: 78%;
    max-height: 100%;
    object-fit: contain;
  }

  .panara .cover {
    background:
      radial-gradient(ellipse at 49% 48%, #3c5949 0%, transparent 58%),
      repeating-linear-gradient(90deg, #faf5e90d 0 1px, transparent 1px 35px),
      #21342b;
  }

  .panara .cover img {
    width: auto;
    max-width: 74%;
    height: 88%;
    border-radius: 0.55rem;
    box-shadow: 0 12px 38px #101b13a6;
  }

  .card-copy {
    position: relative;
    padding: 1.35rem 4rem 1.5rem 1.45rem;
  }

  .card-copy h3 {
    margin: 0.35rem 0;
    font-size: clamp(1.5rem, 3vw, 2.1rem);
  }

  .card-copy p:not(.eyebrow) {
    max-width: 34ch;
    margin: 0;
    color: var(--muted);
  }

  .card-copy .arrow-circle {
    position: absolute;
    top: 1.4rem;
    right: 1.35rem;
  }

  @media (min-width: 50rem) {
    .featured {
      grid-column: 1 / -1;
    }

    .featured a {
      grid-template-columns: 1.35fr 1fr;
    }

    .featured .cover {
      aspect-ratio: 1.62;
    }

    .featured .card-copy {
      align-self: center;
      padding: clamp(1.75rem, 5vw, 3.5rem);
    }

    .featured .card-copy h3 {
      font-size: clamp(2.5rem, 6vw, 4.9rem);
    }

    .featured .card-copy .arrow-circle {
      position: static;
      margin-top: 1.55rem;
    }
  }
</style>
