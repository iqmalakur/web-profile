<script lang="ts">
  import Hero from "$lib/components/Hero.svelte";
  import ProjectCard from "$lib/components/ProjectCard.svelte";
  import Skills from "$lib/components/Skills.svelte";
  import { highlightedProjects } from "$lib/content/projects";
  import { revealItems } from "$lib/motion/ui";
</script>

<svelte:head>
  <title>Iqmal Akbar Kurnia — Software Engineer</title>
  <meta name="description" content="The software engineering portfolio of Iqmal Akbar Kurnia." />
  <meta property="og:title" content="Iqmal Akbar Kurnia — Software Engineer" />
  <meta property="og:description" content="Selected software projects and skills from Iqmal Akbar Kurnia." />
</svelte:head>

<Hero />

<section class="shell section about-section" id="about" aria-labelledby="about-heading">
  <h2 id="about-heading">About me</h2>
  <div>
    <p>
      I’m a software engineer who enjoys solving problems and building things that people find
      useful. I work across the stack, from developing new features to improving existing systems.
    </p>
    <p>
      I like to understand the why behind what I build. Working with others has taught me to
      question assumptions, share ideas, and recognize when an improvement isn’t worth the
      complexity it adds.
    </p>
    <p>
      Outside of work, a lot of what I build starts with curiosity. Sometimes I wonder if I could
      build something myself. Sometimes I just wish something worked a little differently. Seeing
      others find value in what I’ve built makes it even more rewarding.
    </p>
    <p>
      Away from the keyboard, I enjoy archery. It challenges me to stay focused and consistent,
      but what I appreciate most is how it teaches me to be patient with my own progress.
    </p>
  </div>
</section>

<section class="shell section" id="work" aria-labelledby="work-heading">
  <div class="section-heading">
    <h2 id="work-heading">Selected work</h2>
    <a class="text-link" href="/projects">All projects <span aria-hidden="true">↗</span></a>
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
