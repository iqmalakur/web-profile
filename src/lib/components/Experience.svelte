<script lang="ts">
  import { experiences, formatPeriod } from "$lib/content/experience";
  import { contacts } from "$lib/content/profile";
  import { locale, messages } from "$lib/i18n";
  import { revealItems } from "$lib/motion/ui";

  const linkedin = contacts.find(({ key }) => key === "linkedin")?.link;
  const language = $derived(locale());
</script>

<section class="shell section" id="experience" aria-labelledby="experience-heading">
  <div class="section-heading">
    <h2 id="experience-heading">{messages().nav.experience}<span aria-hidden="true">.</span></h2>
    {#if linkedin}
      <a class="text-link" href={linkedin.href} target="_blank" rel="noopener">
        {linkedin.label} <span aria-hidden="true">↗</span>
      </a>
    {/if}
  </div>

  <ol class="timeline" role="list" use:revealItems>
    {#each experiences as entry (entry.id)}
      <li class="timeline-entry" class:current={!entry.end}>
        <p class="period">{formatPeriod(entry, language)}</p>
        <div class="entry-body" data-reveal>
          <h3>{entry.role}</h3>
          <p class="organization">
            {#if entry.organization.website}
              <a href={entry.organization.website} target="_blank" rel="noopener">
                {entry.organization.name} <span aria-hidden="true">↗</span>
              </a>
            {:else}
              {entry.organization.name}
            {/if}
          </p>
          <p class="summary">{entry.summary[language]}</p>
          {#if entry.highlights?.length}
            <ul class="highlights">
              {#each entry.highlights as highlight}
                <li>{highlight[language]}</li>
              {/each}
            </ul>
          {/if}
          {#if entry.tools?.length}
            <ul class="tools" role="list">
              {#each entry.tools as tool}
                <li>{tool}</li>
              {/each}
            </ul>
          {/if}
        </div>
      </li>
    {/each}
  </ol>
</section>

<style>
  #experience {
    border-top: 1px solid var(--line);
  }

  h2 span {
    color: var(--copper);
  }

  .timeline {
    --period-width: clamp(11rem, 22vw, 16rem);
    --row-gap: clamp(1.5rem, 3vw, 2.5rem);
    --rail: var(--period-width);
    --marker-center: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .timeline-entry {
    position: relative;
    display: grid;
    grid-template-columns: var(--period-width) minmax(0, 1fr);
    padding-bottom: var(--row-gap);
  }

  .timeline-entry:last-child {
    padding-bottom: 0;
  }

  .timeline-entry::before,
  .timeline-entry::after {
    position: absolute;
    left: var(--rail);
    transform: translateX(-50%);
    content: "";
  }

  .timeline-entry::before {
    inset-block: 0;
    width: 1px;
    background: var(--line);
  }

  .timeline-entry:first-child::before {
    top: var(--marker-center);
  }

  .timeline-entry:last-child::before {
    bottom: auto;
    height: var(--marker-center);
  }

  .timeline-entry::after {
    top: var(--marker-center);
    width: 0.65rem;
    height: 0.65rem;
    transform: translate(-50%, -50%);
    border: 1px solid var(--rust);
    border-radius: 50%;
    background: var(--paper);
  }

  .timeline-entry.current::after {
    background: var(--copper);
  }

  .period {
    margin: 0;
    padding-inline-end: 1.25rem;
    color: var(--muted);
    font: 500 clamp(0.78rem, 1.3vw, 0.92rem) / 1.5rem var(--mono);
  }

  .current .period {
    color: var(--rust);
    font-weight: 650;
  }

  .entry-body {
    max-width: 44rem;
    margin-inline-start: clamp(1.25rem, 3vw, 2.5rem);
  }

  h3 {
    margin: 0;
    font-size: clamp(1.25rem, 2vw, 1.65rem);
    line-height: 1.2;
    letter-spacing: -0.035em;
  }

  .organization {
    margin: 0.25rem 0 0;
    font-weight: 600;
  }

  .organization a {
    color: var(--rust);
    text-decoration: underline;
    text-decoration-color: var(--line);
    text-underline-offset: 0.25em;
  }

  .organization a:hover,
  .organization a:focus-visible {
    text-decoration-color: currentColor;
  }

  .summary,
  .highlights {
    margin: 0.6rem 0 0;
    color: var(--muted);
    text-wrap: pretty;
  }

  .highlights {
    padding-inline-start: 1.15em;
  }

  .highlights li + li {
    margin-top: 0.25em;
  }

  .highlights li::marker {
    color: var(--rust);
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 0.85rem;
    margin: 0.85rem 0 0;
    padding: 0;
    list-style: none;
  }

  .tools li {
    color: var(--muted);
    font: 0.84rem/1.6 var(--mono);
  }

  @media (max-width: 54rem) {
    .timeline {
      --rail: 0.325rem;
    }

    .timeline-entry {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.3rem;
      padding-inline-start: 1.35rem;
    }

    .period,
    .entry-body {
      margin-inline-start: 0;
      padding-inline-end: 0;
    }
  }
</style>
