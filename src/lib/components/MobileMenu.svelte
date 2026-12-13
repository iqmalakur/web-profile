<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import type { Snippet } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { messages } from "$lib/i18n";

  let { links, current, socialLinks }: {
    links: { href: string; label: string }[];
    current: string;
    socialLinks: Snippet;
  } = $props();

  const nav = $derived(messages().nav);
  const desktop = new MediaQuery("(width > 54rem)");
  let drawer: HTMLDialogElement;
  let expanded = $state(false);

  function openMenu() {
    drawer.showModal();
    drawer.scrollTop = 0;
    expanded = true;
  }

  function closeMenu() {
    drawer.close();
  }

  $effect(() => {
    if (desktop.current && expanded) closeMenu();
  });

  afterNavigate(closeMenu);
</script>

<button
  class="toggle"
  type="button"
  aria-label={nav.open}
  aria-haspopup="dialog"
  aria-expanded={expanded}
  aria-controls="mobile-nav"
  onclick={openMenu}
>
  <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
    <path d="M2 6h20M2 12h20M2 18h20" />
  </svg>
</button>

<dialog
  bind:this={drawer}
  id="mobile-nav"
  aria-label={nav.main}
  onclose={() => (expanded = false)}
  onclick={(event) => {
    if (event.target === drawer || (event.target instanceof Element && event.target.closest("a"))) {
      closeMenu();
    }
  }}
  onkeydown={(event) => {
    if (event.key === "Escape") event.stopPropagation();
  }}
>
  <div class="panel">
    <div class="top">
      <span class="eyebrow">Menu</span>
      <button type="button" aria-label={nav.close} onclick={closeMenu}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
          <path d="M4 4l16 16M20 4L4 20" />
        </svg>
      </button>
    </div>

    <nav class="links" aria-label={nav.main}>
      {#each links as item (item.href)}
        <a href={item.href} aria-current={current === item.href ? "location" : undefined}>
          {item.label}
        </a>
      {/each}
    </nav>

    <div class="contact">
      <a class="button primary" href="#contact" aria-current={current === "#contact" ? "location" : undefined}>
        {nav.contact} <span aria-hidden="true">↓</span>
      </a>
      <nav class="socials" aria-label={nav.social}>
        {@render socialLinks()}
      </nav>
    </div>
  </div>
</dialog>

<style>
  :global(html:has(#mobile-nav[open])) {
    overflow: hidden;
  }

  button {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    margin-inline-end: -0.55rem;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: pointer;
  }

  @media (width > 54rem) {
    .toggle {
      display: none;
    }
  }

  svg {
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
  }

  dialog {
    --top-height: calc(var(--header-height) + env(safe-area-inset-top));
    position: fixed;
    inset: 0 0 0 auto;
    width: min(86vw, 25rem);
    height: 100%;
    height: 100dvh;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 0;
    border: 0;
    background: #161412;
    color: #f3e8d8;
    overflow: auto;
    overscroll-behavior: contain;
    scroll-padding-block-start: var(--top-height);
  }

  dialog::backdrop {
    background: #090705ad;
  }

  @media (prefers-reduced-motion: no-preference) {
    dialog {
      transform: translateX(100%);
      transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
        display 260ms allow-discrete, overlay 260ms allow-discrete;
    }

    dialog[open] {
      transform: translateX(0);
    }

    dialog::backdrop {
      opacity: 0;
      transition: opacity 200ms ease-out, display 260ms allow-discrete, overlay 260ms allow-discrete;
    }

    dialog[open]::backdrop {
      opacity: 1;
    }

    @starting-style {
      dialog[open] {
        transform: translateX(100%);
      }

      dialog[open]::backdrop {
        opacity: 0;
      }
    }
  }

  .panel {
    --gutter: clamp(1.25rem, 6.4vw, 2rem);
    display: flex;
    flex-direction: column;
    min-height: 100%;
    padding-inline: var(--gutter) max(var(--gutter), env(safe-area-inset-right));
    padding-bottom: max(1rem, env(safe-area-inset-bottom));
  }

  .top, .links a, .socials {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .top {
    position: sticky;
    top: 0;
    z-index: 1;
    min-height: var(--top-height);
    padding-top: env(safe-area-inset-top);
    border-bottom: 1px solid #f3e8d835;
    background: #161412;
  }

  .eyebrow {
    color: var(--copper);
    letter-spacing: 0.12em;
  }

  .links {
    padding-block: clamp(1rem, 5dvh, 3.5rem);
  }

  .links a {
    min-height: clamp(3.75rem, 9dvh, 5rem);
    padding-block: 0.4em;
    border-bottom: 1px solid var(--dark-line);
    font-size: clamp(1.65rem, 7.5vw, 2.2rem);
    font-weight: 600;
    letter-spacing: -0.035em;
    line-height: 1.15;
  }

  .links a[aria-current], .links a:hover, button:hover {
    color: var(--copper);
  }

  .links a[aria-current]::after, .button[aria-current]::after {
    content: "";
    width: 0.3em;
    height: 0.3em;
    border-radius: 50%;
    background: currentColor;
  }

  .button[aria-current] span {
    display: none;
  }

  .contact {
    margin-top: auto;
  }

  .button {
    justify-content: space-between;
    width: 100%;
    min-height: 3.25rem;
  }

  .socials {
    flex-wrap: wrap;
    column-gap: 0.5rem;
    margin-top: 0.75rem;
    font-size: clamp(0.8rem, 3.5vw, 0.95rem);
    color: var(--ash);
  }

  .socials :global(a) {
    display: inline-flex;
    align-items: center;
    gap: 0.2em;
    min-height: 2.75rem;
  }
</style>
