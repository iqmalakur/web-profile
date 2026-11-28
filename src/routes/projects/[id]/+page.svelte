<script lang="ts">
  import ProjectGallery from "$lib/components/ProjectGallery.svelte";
  import TogetherSafeScene from "$lib/scenes/TogetherSafeScene.svelte";
  import { detailMotion } from "$lib/motion/ui";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();
  const project = $derived(data.project);
  const primaryLink = $derived(
    project.links?.find((link) => link.type === "demo") ??
    project.links?.find((link) => link.type === "download"),
  );
  const resourceLinks = $derived(project.links?.filter((link) => link !== primaryLink));
</script>

<svelte:head>
  <title>{project.name} — Iqmal Akbar Kurnia</title>
  <meta name="description" content={project.summary} />
  <meta property="og:title" content={project.name} />
  <meta property="og:description" content={project.summary} />
</svelte:head>

{#key project.id}
  <article class="shell section detail" use:detailMotion>
    <a class="text-link back" href="/projects"><span aria-hidden="true">←</span> All projects</a>

    <header class="detail-heading" data-detail-heading>
      {#if project.category}
        <p class="eyebrow">{project.category}</p>
      {/if}
      <h1>{project.name}</h1>
      <p class="lead">{project.summary}</p>
      {#if primaryLink}
        <a class="button primary-link" href={primaryLink.href}>
          {primaryLink.label}
          <span aria-hidden="true">{primaryLink.type === "download" ? "↓" : "↗"}</span>
        </a>
      {/if}
    </header>

    <div data-detail-media>
      <ProjectGallery {project} />
    </div>

    <div class="detail-info">
      <section aria-labelledby="overview-heading">
        <h2 id="overview-heading">Overview</h2>
        <p>{project.description ?? project.summary}</p>
        {#if project.role}
          <p><strong>Role</strong> · {project.role}</p>
        {/if}
      </section>

      <aside class="project-facts" aria-label="Project resources">
        {#if project.technologies?.length}
          <h2>Technologies</h2>
          <ul class="technology-list">
            {#each project.technologies as technology (technology)}
              <li>{technology}</li>
            {/each}
          </ul>
        {/if}

        {#if resourceLinks?.length}
          <h2>Project links</h2>
          <ul class="link-list">
            {#each resourceLinks as link (link.href)}
              <li>
                <a href={link.href}>
                  {link.label} <span aria-hidden="true">{link.type === "download" ? "↓" : "↗"}</span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}
      </aside>
    </div>

    {#if project.id === "together-safe"}
      <TogetherSafeScene />
    {/if}
  </article>
{/key}

<style>
  .detail {
    padding-top: clamp(2rem, 5vw, 4.5rem);
  }

  .back {
    margin-bottom: clamp(1.5rem, 4vw, 2.75rem);
  }

  .detail-heading {
    margin-bottom: clamp(1.6rem, 4vw, 2.75rem);
  }

  h1 {
    margin: 0.35rem 0 0.5rem;
    font-size: clamp(2.9rem, 8vw, 6.25rem);
    overflow-wrap: anywhere;
  }

  .lead {
    max-width: 51ch;
    margin: 0;
    color: var(--muted);
    font-size: clamp(1rem, 2.4vw, 1.35rem);
  }

  .primary-link {
    margin-top: 1.15rem;
    background: var(--ink);
    border-color: var(--ink);
    color: var(--paper);
  }

  .primary-link:hover {
    background: var(--rust);
    border-color: var(--rust);
  }

  .detail-info {
    display: grid;
    grid-template-columns: minmax(0, 1.65fr) minmax(0, 1fr);
    gap: clamp(1.5rem, 6vw, 5rem);
    margin-top: 2.5rem;
    padding-block: 2rem;
    border-top: 1px solid var(--line);
  }

  .detail-info h2 {
    margin: 0 0 0.7rem;
    font-size: clamp(1.35rem, 3vw, 2rem);
  }

  .detail-info p {
    max-width: 55ch;
    margin: 0;
    color: var(--muted);
  }

  .detail-info p + p {
    margin-top: 1rem;
  }

  .technology-list, .link-list {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    padding: 0;
    margin: 0;
    list-style: none;
  }

  .technology-list {
    margin-bottom: 1.75rem;
  }

  .technology-list li {
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    background: var(--surface);
    font-size: 0.85rem;
  }

  .link-list a {
    display: inline-flex;
    gap: 0.45rem;
    padding: 0.55rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 0.45rem;
    font-size: 0.85rem;
  }

  .link-list a:hover {
    border-color: var(--rust);
  }

  @media (max-width: 42rem) {
    .detail-info {
      grid-template-columns: 1fr;
    }
  }
</style>
