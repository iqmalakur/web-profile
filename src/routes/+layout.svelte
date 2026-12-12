<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import type { Snippet } from "svelte";
  import BrandMark from "$lib/brand/BrandMark.svelte";
  import LanguageSwitch from "$lib/components/LanguageSwitch.svelte";
  import { href, locale, messages } from "$lib/i18n";
  import "../style.css";

  let { children }: { children: Snippet } = $props();
  const nav = $derived(messages().nav);

  $effect(() => {
    document.documentElement.lang = locale();
  });

  let menuOpen = $state(false);
  let menuToggle: HTMLButtonElement;

  function closeMenu() {
    menuOpen = false;
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key === "Escape" && menuOpen) {
      closeMenu();
      menuToggle.focus();
    }
  }

  afterNavigate(closeMenu);
</script>

<svelte:window onkeydown={handleEscape} />

{#snippet mainLinks()}
  <a href={`${href("/")}#about`} onclick={closeMenu}>{nav.about}</a>
  <a
    href={href("/projects")}
    aria-current={page.url.pathname === href("/projects") ? "page" : undefined}
    onclick={closeMenu}
  >
    {nav.projects}
  </a>
{/snippet}

<a class="skip-link" href="#main-content">{nav.skip}</a>

<header class="site-header">
  <div class="header-inner">
    <a class="site-brand" href={href("/")} aria-label={nav.home}>
      <BrandMark />
    </a>

    <div class="header-actions">
      <nav class="desktop-nav" aria-label={nav.main}>
        {@render mainLinks()}
      </nav>

      <LanguageSwitch onOpen={closeMenu} />

      <a class="nav-contact" href="mailto:iakbarkurnia@gmail.com">
        {nav.contact} <span aria-hidden="true">↗</span>
      </a>

      <button
        bind:this={menuToggle}
        class="menu-toggle"
        type="button"
        aria-label={menuOpen ? nav.close : nav.open}
        aria-controls="mobile-nav"
        aria-expanded={menuOpen}
        onclick={() => (menuOpen = !menuOpen)}
      >
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true">
          <path
            d={menuOpen ? "M4 4l16 16M20 4L4 20" : "M2 6h20M2 12h20M2 18h20"}
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
      </button>

      <nav id="mobile-nav" class="mobile-nav" aria-label={nav.main} hidden={!menuOpen}>
        {@render mainLinks()}
      </nav>
    </div>
  </div>
</header>

<main id="main-content" tabindex="-1">
  {@render children()}
</main>

<footer id="contact" class="site-footer">
  <div class="shell">
    <div class="footer-main">
      <div>
        <p class="eyebrow">{nav.contact}</p>
        <h2>{nav.invitation}</h2>
        <a class="email" href="mailto:iakbarkurnia@gmail.com">
          iakbarkurnia@gmail.com <span aria-hidden="true">↗</span>
        </a>
      </div>
      <nav aria-label={nav.social}>
        <a href="https://github.com/iqmalakur">GitHub <span aria-hidden="true">↗</span></a>
        <a href="https://www.linkedin.com/in/iqmalakur/">LinkedIn <span aria-hidden="true">↗</span></a>
        <a href="https://instagram.com/iqmal.akur">Instagram <span aria-hidden="true">↗</span></a>
      </nav>
    </div>
    <p class="copyright">© {new Date().getFullYear()} Iqmal Akbar Kurnia</p>
  </div>
</footer>

<style>
  .site-header {
    position: relative;
    z-index: 2;
    background: #161412;
    color: #f3e8d8;
  }

  .header-inner, .footer-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .header-inner {
    position: relative;
    width: min(92.5%, 100rem);
    min-height: clamp(4.4rem, 5.2vw, 5.65rem);
    margin-inline: auto;
    border-bottom: 1px solid #f3e8d835;
  }

  .header-actions,
  .desktop-nav {
    display: flex;
    align-items: center;
    gap: clamp(1.5rem, 3.25vw, 3.6rem);
    font-size: clamp(0.98rem, 1.15vw, 1.22rem);
  }

  .site-brand {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: var(--copper);
  }

  .site-brand :global(svg) {
    width: clamp(5.5rem, 7.4vw, 7.75rem);
    height: auto;
  }

  .site-footer nav {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: clamp(1rem, 3vw, 2rem);
    font-size: 0.875rem;
  }

  .site-footer nav a {
    color: var(--ash);
  }

  nav a:hover,
  nav a[aria-current="page"],
  .nav-contact:hover,
  .email:hover {
    color: var(--copper);
  }

  .nav-contact {
    display: inline-flex;
    align-items: center;
    gap: 0.35em;
    min-height: 2rem;
    padding: 0.2em 1em;
    border: 1px solid currentColor;
    border-radius: 100px;
    white-space: nowrap;
  }

  .menu-toggle,
  .mobile-nav {
    display: none;
  }

  .site-footer nav a span {
    margin-inline-start: 0.15rem;
  }

  .site-footer {
    padding: clamp(3rem, 8vw, 6rem) 0 1.5rem;
    background: var(--ink);
    color: var(--paper);
  }

  .footer-main {
    align-items: end;
    margin-bottom: 3rem;
  }

  .footer-main h2 {
    margin: 0 0 0.65rem;
    font-size: clamp(2rem, 5vw, 4rem);
  }

  .site-footer .eyebrow {
    color: var(--copper);
  }

  .email {
    font-size: clamp(1rem, 2vw, 1.15rem);
    color: var(--ash);
    text-underline-offset: 0.25em;
    text-decoration: underline;
  }

  .copyright {
    margin: 0;
    padding-top: 1.3rem;
    border-top: 1px solid var(--dark-line);
    color: var(--ash);
    font-size: 0.85rem;
  }

  @media (max-width: 38rem) {
    .footer-main {
      flex-direction: column;
      align-items: start;
      gap: 1.75rem;
    }
  }

  @media (max-width: 54rem) {
    .header-inner {
      width: 87.2%;
      min-height: 4.25rem;
      gap: 0.25rem;
    }

    .site-brand :global(svg) {
      width: clamp(3.75rem, 20vw, 5.5rem);
    }

    .header-actions {
      gap: clamp(0.45rem, 3.2vw, 1rem);
      font-size: clamp(0.78rem, 3.5vw, 1.1rem);
    }

    .desktop-nav {
      display: none;
    }

    .menu-toggle {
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

    .mobile-nav:not([hidden]) {
      position: absolute;
      top: calc(100% + 0.5rem);
      right: 0;
      display: grid;
      min-width: 10rem;
      padding: 0.3rem 0.8rem;
      border: 1px solid var(--dark-line);
      border-radius: 0.45rem;
      background: #211c18;
      font-size: 1rem;
    }

    .mobile-nav a {
      display: flex;
      align-items: center;
      min-height: 2.75rem;
    }
  }

  @media (max-width: 24rem) {
    .nav-contact {
      padding-inline: 0.65em;
    }

    .nav-contact span {
      display: none;
    }

    .header-actions {
      gap: 0.3rem;
    }
  }
</style>
