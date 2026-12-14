<script lang="ts">
  import Experience from "$lib/components/Experience.svelte";
  import Hero from "$lib/components/Hero.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import Skills from "$lib/components/Skills.svelte";
  import { highlightedProjects } from "$lib/content/projects";
  import { revealItems } from "$lib/motion/ui";
  import { href, messages } from "$lib/i18n";

  const home = $derived(messages().home);
</script>

<svelte:head>
  <title>Iqmal Akbar Kurnia — Software Engineer</title>
  <meta name="description" content={home.description} />
  <meta property="og:title" content="Iqmal Akbar Kurnia — Software Engineer" />
  <meta property="og:description" content={home.socialDescription} />
</svelte:head>

<Hero />

{#snippet aboutText(paragraph: string)}
  {#each paragraph.split("**") as part, index}
    {#if index % 2 === 1}<strong>{part}</strong>{:else}{part}{/if}
  {/each}
{/snippet}

<section class="shell section about-section" id="about" aria-labelledby="about-heading">
  <div>
    <h2 id="about-heading">{home.about}<span aria-hidden="true">.</span></h2>
    <p class="about-intro">{@render aboutText(home.paragraphs[0])}</p>
  </div>

  <div class="about-body">
    {#each home.paragraphs.slice(1) as paragraph}
      <p>{@render aboutText(paragraph)}</p>
    {/each}
  </div>
</section>

<Experience />

<section class="shell section" id="work" aria-labelledby="work-heading">
  <div class="section-heading">
    <h2 id="work-heading">{home.work}</h2>
    <a class="text-link" href={href("/projects")}>
      {messages().projects.all} <span aria-hidden="true">↗</span>
    </a>
  </div>

  <div class="project-grid" use:revealItems>
    {#each highlightedProjects as project, index (project.id)}
      <ProjectCard {project} featured={index === 0} />
    {/each}
  </div>
</section>

<Skills />

<style>
  #work {
    border-top: 1px solid var(--line);
  }

  .about-section {
    display: grid;
    grid-template-columns: 5fr 7fr;
    gap: clamp(3rem, 7vw, 6.5rem);
    padding-block: clamp(3.25rem, 7vw, 6rem);
  }

  .about-section h2 {
    margin: 0 0 clamp(1.25rem, 2.2vw, 2rem);
  }

  .about-section h2 span {
    color: var(--copper);
  }

  .about-section p {
    margin: 0;
    text-wrap: pretty;
  }

  .about-section strong {
    color: var(--ink);
    font-weight: 600;
    box-shadow: inset 0 -0.36em color-mix(in srgb, var(--copper) 25%, transparent);
    box-decoration-break: clone;
    -webkit-box-decoration-break: clone;
  }

  .about-intro {
    font-size: clamp(1.35rem, 2.25vw, 1.85rem);
    font-weight: 500;
    line-height: 1.38;
    letter-spacing: -0.025em;
  }

  .about-body {
    color: var(--muted);
    font-size: clamp(1.05rem, 1.5vw, 1.18rem);
    line-height: 1.65;
  }

  .about-body p + p {
    margin-top: 1.15em;
  }

  @media (max-width: 54rem) {
    .about-section {
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }

    .about-section > div {
      max-width: 40rem;
    }
  }
</style>
