<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { onMount, type Snippet } from "svelte";
  import BrandMark from "$lib/brand/BrandMark.svelte";
  import LanguageSwitch from "$lib/components/LanguageSwitch.svelte";
  import MobileMenu from "$lib/components/MobileMenu.svelte";
  import { provideBot } from "$lib/chat/bot-context";
  import AkurBot from "$lib/chat/AkurBot.svelte";
  import { contacts, profile, socialLinks as socials } from "$lib/content/profile";
  import { href, locale, messages } from "$lib/i18n";
  import "../style.css";

  let { children }: { children: Snippet } = $props();
  provideBot();

  const nav = $derived(messages().nav);
  const home = $derived(href("/"));
  const links = $derived([
    { href: home, label: nav.homeLink },
    { href: `${home}#about`, label: nav.about },
    { href: `${home}#experience`, label: nav.experience },
    { href: `${home}#work`, label: nav.projects },
    { href: `${home}#skills`, label: "Skills & Tools" },
  ]);
  const email = contacts.find(({ key }) => key === "email")?.link;
  let header: HTMLElement;
  let current = $state("");
  const activeHash = $derived(current.startsWith(home) ? current.slice(home.length) : current || page.url.hash);

  // Let initial fragment jumps and SvelteKit's scroll restoration finish before animating links.
  onMount(() => {
    const root = document.documentElement;
    const enable = () => root.classList.add("smooth-scroll");
    if (document.readyState === "complete") enable();
    else window.addEventListener("load", enable, { once: true });
    return () => {
      window.removeEventListener("load", enable);
      root.classList.remove("smooth-scroll");
    };
  });

  $effect(() => {
    document.documentElement.lang = locale();
  });

  $effect(() => {
    const url = page.url;
    if (url.pathname !== home) {
      current = url.hash === "#contact" ? "#contact" : "";
      return;
    }

    const sections = document.querySelectorAll<HTMLElement>("main > section[id]");
    let timer: number;

    function visibleHash() {
      const top = header.offsetHeight;
      const marker = top + (window.innerHeight - top) * 0.3;
      const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
      let hash = "";

      for (const section of sections) {
        const start = section.getBoundingClientRect().top;
        // On tall screens, Skills and Contact can share the same scroll position.
        if (atEnd && url.hash === "#skills" && section.id === "skills" && start >= top - 1) {
          return "#skills";
        }
        if (start <= marker) hash = `#${section.id}`;
      }
      return atEnd ? "#contact" : hash;
    }

    function update(event?: Event) {
      const hash = visibleHash();
      current = hash === "#contact" ? hash : home + hash;
      window.clearTimeout(timer);
      if (!event || url.hash === hash) return;

      // Let smooth scrolling finish before replacing the current history entry.
      timer = window.setTimeout(() => {
        const target = new URL(url);
        target.hash = hash;
        void goto(target, { replaceState: true, noScroll: true, keepFocus: true, state: page.state });
      }, 120);
    }

    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  });
</script>

{#snippet socialLinks()}
  {#each socials as link (link.href)}
    <a href={link.href} target="_blank" rel="noopener">
      {link.label} <span aria-hidden="true">↗</span>
    </a>
  {/each}
{/snippet}

<a class="skip-link" href="#main-content">{nav.skip}</a>

<header class="site-header" bind:this={header}>
  <div class="header-inner">
    <a class="site-brand" href={home} aria-label={nav.home}>
      <BrandMark />
    </a>

    <div class="header-actions">
      <nav class="desktop-nav" aria-label={nav.main}>
        {#each links as link (link.href)}
          <a href={link.href} aria-current={current === link.href ? "location" : undefined}>
            {link.label}
          </a>
        {/each}
      </nav>

      <LanguageSwitch />

      <a class="nav-contact" href="#contact" aria-current={current === "#contact" ? "location" : undefined}>
        {nav.contact} <span aria-hidden="true">↓</span>
      </a>

      <MobileMenu {links} {current} {socialLinks} />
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
        {#if email}
          <a class="email" href={email.href}>
            {email.label} <span aria-hidden="true">↗</span>
          </a>
        {/if}
      </div>
      <nav aria-label={nav.social}>
        {@render socialLinks()}
      </nav>
    </div>
    <p class="copyright">© {new Date().getFullYear()} {profile.name}</p>
  </div>
</footer>

<AkurBot section={activeHash} />

<style>
  .site-header {
    position: fixed;
    inset: 0 0 auto;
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
    min-height: var(--header-height);
    margin-inline: auto;
    border-bottom: 1px solid #f3e8d835;
  }

  .header-actions,
  .desktop-nav {
    display: flex;
    align-items: center;
    gap: clamp(0.75rem, 4.5vw - 1.7rem, 3.6rem);
    font-size: clamp(0.98rem, 1.15vw, 1.22rem);
  }

  .desktop-nav a {
    white-space: nowrap;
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
  .desktop-nav a[aria-current],
  .nav-contact[aria-current],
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
      gap: 0.25rem;
    }

    .site-brand :global(svg) {
      width: clamp(3.75rem, 20vw, 5.5rem);
    }

    .header-actions {
      gap: clamp(1rem, 5vw, 1.75rem);
      font-size: 1rem;
    }

    .desktop-nav, .nav-contact {
      display: none;
    }
  }
</style>
