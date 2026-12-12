<script lang="ts">
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import { projects } from "$lib/content/projects";
  import { revealItems } from "$lib/motion/ui";
  import { messages } from "$lib/i18n";

  const text = $derived(messages());
</script>

<svelte:head>
  <title>{text.nav.projects} — Iqmal Akbar Kurnia</title>
  <meta name="description" content={text.projects.description} />
</svelte:head>

<section class="shell section catalog">
  <header class="catalog-header">
    <h1>{text.nav.projects}</h1>
    <p>{text.projects.intro}</p>
  </header>

  <div class="project-grid" use:revealItems>
    {#each projects as project (project.id)}
      <ProjectCard {project} />
    {/each}
  </div>
</section>

<style>
  .catalog-header {
    padding-bottom: clamp(1.75rem, 4vw, 3rem);
    margin-bottom: 2rem;
    border-bottom: 1px solid var(--line);
  }

  h1 {
    margin: 0 0 0.5rem;
    font-size: clamp(3rem, 8vw, 6.5rem);
  }

  p {
    margin: 0;
    color: var(--muted);
    font-size: clamp(1rem, 2.3vw, 1.22rem);
  }
</style>
