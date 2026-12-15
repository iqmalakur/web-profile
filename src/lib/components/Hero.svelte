<script lang="ts">
  import Workspace from "$lib/scenes/Workspace.svelte";
  import { contacts } from "$lib/content/profile";
  import { messages } from "$lib/i18n";

  const home = $derived(messages().home);
  const github = contacts.find(({ key }) => key === "github")?.link;
</script>

<section class="hero" aria-labelledby="hero-heading">
  <div class="hero-inner">
    <div class="hero-copy">
      <p class="eyebrow">
        <span class="role-dot" aria-hidden="true"></span> Software Engineer
      </p>
      <h1 id="hero-heading">Iqmal Akbar<br />Kurnia<span>.</span></h1>
      <p class="intro">{home.intro}</p>

      <div class="hero-actions">
        <a class="button primary" href="#work">
          {home.viewWork} <span aria-hidden="true">↓</span>
        </a>
        {#if github}
          <a class="text-link light" href={github.href} target="_blank" rel="noopener">
            {github.label} <span aria-hidden="true">↗</span>
          </a>
        {/if}
      </div>
    </div>

    <div class="art">
      <Workspace />
    </div>
  </div>
</section>

<style>
  .hero {
    overflow: clip;
    color: #f3e8d8;
    background: #161412;
  }

  .hero-inner {
    display: grid;
    grid-template-columns: 36.5% minmax(0, 1fr);
    align-items: center;
    width: min(92.5%, 100rem);
    margin-inline: auto;
    padding-block: clamp(2.6rem, 4vw, 4.25rem) clamp(2rem, 2.5vw, 3.5rem);
  }

  .hero-copy {
    position: relative;
    z-index: 1;
    margin-bottom: clamp(2.75rem, 6vw, 6.25rem);
  }

  .eyebrow {
    display: flex;
    align-items: center;
    gap: 0.8em;
    color: var(--copper);
    font-size: clamp(0.86rem, 1.36vw, 1.4rem);
    font-weight: 500;
    letter-spacing: 0.12em;
  }

  .role-dot {
    width: 0.6em;
    height: 0.6em;
    flex: 0 0 auto;
    border-radius: 50%;
    background: currentColor;
  }

  h1 {
    margin: 0.2em 0 0.19em;
    font-size: clamp(3.4rem, 6.25vw, 6.6rem);
    line-height: 1;
  }

  h1 span {
    color: var(--copper);
  }

  .intro {
    margin: 0;
    text-wrap: balance;
    color: var(--ash);
    font-size: clamp(1rem, 1.68vw, 1.8rem);
  }

  .hero-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem clamp(1.2rem, 2.85vw, 3rem);
    margin-top: clamp(1.65rem, 2.9vw, 3rem);
    font-size: clamp(0.94rem, 1.35vw, 1.4rem);
  }

  .hero-actions .button {
    gap: 0.65em;
    padding: 0.55em 1.15em;
    border-radius: 0.45em;
  }

  .hero-actions .text-link {
    font-size: inherit;
    font-weight: 550;
  }

  .art {
    position: relative;
    isolation: isolate;
    margin-inline: max(-2.5vw, -2.7rem) max(-3.25vw, -3.5rem);
  }

  .art::before {
    position: absolute;
    z-index: -1;
    inset: 4% -5% 2%;
    background: radial-gradient(
      ellipse at 63% 53%,
      #b9703932 0%,
      #68402124 37%,
      transparent 68%
    );
    content: "";
    pointer-events: none;
  }

  @media (max-width: 54rem) {
    .hero-inner {
      grid-template-columns: minmax(0, 1fr);
      gap: clamp(2.5rem, 10vw, 5rem);
      width: 100%;
      padding-block: clamp(3rem, 13vw, 5.5rem) clamp(3.5rem, 15vw, 5.5rem);
    }

    .hero-copy {
      width: 87.2%;
      margin: 0 auto;
    }

    .eyebrow {
      font-size: clamp(0.85rem, 4vw, 1.4rem);
    }

    h1 {
      margin-block: 0.24em 0.2em;
      font-size: clamp(2.65rem, 14.25vw, 7rem);
    }

    .intro {
      font-size: clamp(0.82rem, 4.12vw, 1.6rem);
    }

    .hero-actions {
      gap: 0.75rem clamp(0.8rem, 5vw, 3rem);
      margin-top: clamp(1.5rem, 6.35vw, 3rem);
      font-size: clamp(0.8rem, 4.05vw, 1.35rem);
    }

    .hero-actions .button {
      padding-inline: 0.92em;
      gap: 0.5em;
    }

    .art {
      margin-inline: 0;
    }
  }
</style>
