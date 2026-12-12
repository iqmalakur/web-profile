<script lang="ts">
  import type { Project } from "$lib/content/projects";
  import { locale, messages } from "$lib/i18n";
  import { galleryMotion } from "$lib/motion/ui";

  let { project }: { project: Project } = $props();
  const lang = $derived(locale());
  const text = $derived(messages().projects);

  let selected = $state(0);
  let direction = $state(1);

  const items = $derived([
    { type: "image" as const, label: undefined, ...project.cover },
    ...(project.media ?? []),
  ]);
  const active = $derived(items[selected]);

  function select(index: number) {
    if (index === selected) return;

    direction = index > selected ? 1 : -1;
    selected = index;
  }

  function pauseOnLeave(video: HTMLVideoElement) {
    return { destroy: () => video.pause() };
  }
</script>

<figure>
  <div class="media-stage">
    {#key active.src}
      <div class="media-frame" use:galleryMotion={direction}>
        {#if active.type === "image"}
          <img src={active.src} alt={active.alt[lang]} decoding="async" fetchpriority="high" />
        {:else}
          <!-- svelte-ignore a11y_media_has_caption (Projects with speech provide an optional caption track.) -->
          <video
            src={active.src}
            controls
            playsinline
            preload="none"
            poster={active.poster}
            aria-label={active.label[lang]}
            use:pauseOnLeave
          >
            {#if active.captions}
              <track kind="captions" src={active.captions} srclang="en" label="English" />
            {/if}
            <a href={active.src}>{text.download}</a>
          </video>
        {/if}
      </div>
    {/key}
  </div>

  {#if items.length > 1}
    <figcaption>
      <div class="media-options" aria-label={text.media} role="group">
        {#each items as item, index (item.src)}
          <button type="button" aria-pressed={selected === index} onclick={() => select(index)}>
            {item.label?.[lang] ?? text.overview}
          </button>
        {/each}
      </div>
      <a class="text-link" href={active.src}>
        {active.type === "video" ? text.openVideo : text.openImage} <span aria-hidden="true">↗</span>
      </a>
    </figcaption>
  {:else}
    <figcaption>
      <a class="text-link" href={active.src}>
        {text.fullSize} <span aria-hidden="true">↗</span>
      </a>
    </figcaption>
  {/if}
</figure>

<style>
  figure {
    margin: 0;
  }

  .media-stage {
    display: grid;
    aspect-ratio: 1.7;
    background: var(--stage);
    border-radius: var(--radius);
    border: 1px solid var(--line);
    overflow: hidden;
  }

  .media-frame {
    display: grid;
    place-items: center;
    min-width: 0;
    min-height: 0;
    padding: clamp(0.75rem, 3vw, 2.5rem);
  }

  img, video {
    width: 100%;
    height: 100%;
    min-height: 0;
    object-fit: contain;
  }

  figcaption {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-top: 0.85rem;
  }

  .media-options {
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
  }

  .media-options button {
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 0.45rem;
    background: var(--surface);
    color: var(--ink);
    cursor: pointer;
  }

  .media-options button[aria-pressed="true"] {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--paper);
  }

  @media (max-width: 35rem) {
    .media-stage {
      aspect-ratio: 1.2;
    }
  }
</style>
