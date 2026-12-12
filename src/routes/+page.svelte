<script lang="ts">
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

<section class="shell section about-section" id="about" aria-labelledby="about-heading">
  <h2 id="about-heading">{home.about}</h2>
  <div>
    {#each home.paragraphs as paragraph}
      <p>{paragraph}</p>
    {/each}
  </div>
</section>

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
    grid-template-columns: 1fr 1.23fr;
    gap: 2rem;
    padding-top: clamp(3.25rem, 6vw, 5.3rem);
  }

  .about-section h2, .about-section p:first-child {
    margin-top: 0;
  }

  .about-section p {
    max-width: 48ch;
    font-size: clamp(1.05rem, 2vw, 1.3rem);
    color: var(--muted);
  }

  .about-section p:last-child {
    margin-bottom: 0;
  }

  @media (max-width: 42rem) {
    .about-section {
      grid-template-columns: 1fr;
      gap: 0.25rem;
    }
  }
</style>
