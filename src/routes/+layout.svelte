<script lang="ts">
  import { page } from "$app/state";
  import type { Snippet } from "svelte";
  import BrandMark from "$lib/brand/BrandMark.svelte";
  import "../style.css";

  let { children }: { children: Snippet } = $props();
</script>

<a class="skip-link" href="#main-content">Skip to content</a>

<header class="site-header">
  <div class="shell header-inner">
    <a class="site-brand" href="/" aria-label="AKUR home">
      <BrandMark />
    </a>

    <nav aria-label="Main navigation">
      <a href="/projects" aria-current={page.url.pathname === "/projects" ? "page" : undefined}>
        Projects
      </a>
      <a href="/#about">About</a>
      <a class="nav-contact" href="mailto:iakbarkurnia@gmail.com">Get in touch <span aria-hidden="true">↗</span></a>
    </nav>
  </div>
</header>

<main id="main-content" tabindex="-1">
  {@render children()}
</main>

<footer id="contact" class="site-footer">
  <div class="shell">
    <div class="footer-main">
      <div>
        <p class="eyebrow">Get in touch</p>
        <h2>Have something in mind?</h2>
        <a class="email" href="mailto:iakbarkurnia@gmail.com">
          iakbarkurnia@gmail.com <span aria-hidden="true">↗</span>
        </a>
      </div>
      <nav aria-label="Social links">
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
    background: var(--ink);
    color: var(--paper);
    border-bottom: 1px solid var(--dark-line);
  }

  .header-inner, .footer-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .header-inner {
    min-height: 4.75rem;
  }

  .site-brand {
    display: inline-flex;
    align-items: center;
    min-height: 2.75rem;
    color: var(--copper);
  }

  nav {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: clamp(1rem, 3vw, 2rem);
    font-size: 0.875rem;
  }

  nav a {
    color: var(--ash);
  }

  nav a:hover, nav a[aria-current="page"], .email:hover {
    color: var(--copper);
  }

  .nav-contact {
    border: 1px solid var(--dark-line);
    border-radius: 100px;
    padding: 0.55rem 0.9rem;
  }

  .nav-contact span, nav a span {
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

  @media (max-width: 28rem) {
    .header-inner nav {
      gap: 0.75rem;
    }

    .nav-contact {
      padding: 0;
      border: 0;
    }
  }
</style>
