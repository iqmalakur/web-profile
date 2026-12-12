<script lang="ts">
  import { afterNavigate } from "$app/navigation";
  import { page } from "$app/state";
  import { onMount } from "svelte";
  import { locale, messages } from "$lib/i18n";
  import { languages, localizedPath, type Locale } from "$lib/i18n/paths";

  let { onOpen }: { onOpen: () => void } = $props();

  const options = Object.keys(languages) as Locale[];
  const current = $derived(locale());
  let mounted = $state(false);
  let dropdown: HTMLDetailsElement;
  let trigger: HTMLElement;

  function close() {
    dropdown.open = false;
  }

  function closeOutside(event: Event) {
    if (dropdown.open && !event.composedPath().includes(dropdown)) close();
  }

  function handleEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !dropdown.open) return;

    close();
    trigger.focus();
  }

  afterNavigate(close);

  onMount(() => {
    mounted = true;
  });

  // Query strings and fragments are only available after prerendering.
  const suffix = $derived(mounted ? page.url.search + page.url.hash : "");
</script>

<svelte:head>
  {#each options as code}
    <link
      rel="alternate"
      hreflang={code}
      href={localizedPath(page.url.pathname, code)}
    />
  {/each}
</svelte:head>

<svelte:window
  onpointerdown={closeOutside}
  onfocusin={closeOutside}
  onkeydown={handleEscape}
/>

<details
  bind:this={dropdown}
  ontoggle={() => { if (dropdown.open) onOpen(); }}
>
  <summary
    bind:this={trigger}
    aria-label={`${messages().nav.languages}, ${languages[current]}`}
  >
    <svg class="globe" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <ellipse cx="12" cy="12" rx="4.5" ry="10" />
      <path d="M2 12h20" />
    </svg>
    {current.toUpperCase()}
    <svg class="chevron" viewBox="0 0 16 16" aria-hidden="true">
      <path d="m3 6 5 5 5-5" />
    </svg>
  </summary>

  <nav aria-label={messages().nav.languages} data-sveltekit-noscroll>
    {#each options as code (code)}
      <a
        href={localizedPath(page.url.pathname, code) + suffix}
        lang={code}
        hreflang={code}
        aria-current={code === current ? "true" : undefined}
        onclick={close}
      >
        {languages[code]}
        {#if code === current}
          <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="m2 8 4 4 8-8" />
          </svg>
        {/if}
      </a>
    {/each}
  </nav>
</details>

<style>
  details {
    position: relative;
  }

  summary {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.4em;
    min-height: 2.75rem;
    min-width: 2.75rem;
    cursor: pointer;
    list-style: none;
    font-size: max(0.8rem, 0.85em);
    font-weight: 550;
    letter-spacing: 0.04em;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  svg {
    width: 1em;
    height: 1em;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.7;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .globe {
    width: 1.25em;
    height: 1.25em;
  }

  details[open] .chevron {
    transform: rotate(180deg);
  }

  summary:hover,
  details[open] summary,
  a[aria-current] {
    color: var(--copper);
  }

  nav {
    position: absolute;
    top: calc(100% + 0.5rem);
    left: 50%;
    transform: translateX(-50%);
    min-width: 12rem;
    padding: 0.3rem;
    border: 1px solid var(--dark-line);
    border-radius: 0.65rem;
    background: #211c18;
    box-shadow: 0 0.75rem 2rem #0004;
    font-size: 0.9rem;
  }

  a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    min-height: 2.75rem;
    padding-inline: 0.75rem;
    border-radius: 0.4rem;
    white-space: nowrap;
  }

  a:hover,
  a:focus-visible {
    background: #f3e8d810;
  }

  @media (max-width: 24rem) {
    .globe {
      display: none;
    }
  }
</style>
