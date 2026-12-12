<script lang="ts">
  import { page } from "$app/state";
  import { href, messages } from "$lib/i18n";

  const text = $derived(messages().projects);
  const missing = $derived(page.error?.message === "Project not found"
    ? text.missing
    : text.notFound);
</script>

<svelte:head>
  <title>{page.status} — AKUR</title>
</svelte:head>

<section class="shell section">
  <p class="eyebrow">{page.status}</p>
  <h1>{page.status === 404 ? missing : text.unavailable}</h1>
  <a class="text-link" href={href("/projects")}>
    {text.browse} <span aria-hidden="true">↗</span>
  </a>
</section>
