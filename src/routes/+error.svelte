<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>{page.status} — AKUR</title>
</svelte:head>

<section class="shell section">
  <p class="eyebrow">{page.status}</p>
  <h1>{page.error?.message ?? "Page unavailable"}</h1>
  <a class="text-link" href="/projects">Browse projects <span aria-hidden="true">↗</span></a>
</section>
