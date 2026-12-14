<script lang="ts">
  import { Lexer, type Token } from "marked";

  let { text }: { text: string } = $props();
  const tokens = $derived(Lexer.lex(text, { gfm: false }));
</script>

<!-- Only render supported formatting. Navigation links are handled by AskAkur. -->
{#snippet content(parts: Token[] = [])}
  {#each parts as part}
    {#if part.type === "paragraph"}
      <p>{@render content(part.tokens)}</p>
    {:else if part.type === "heading"}
      <p><strong>{@render content(part.tokens)}</strong></p>
    {:else if part.type === "strong"}
      <strong>{@render content(part.tokens)}</strong>
    {:else if part.type === "em"}
      <em>{@render content(part.tokens)}</em>
    {:else if part.type === "codespan"}
      <code>{part.text}</code>
    {:else if part.type === "code"}
      <pre><code>{part.text}</code></pre>
    {:else if part.type === "list"}
      <svelte:element this={part.ordered ? "ol" : "ul"} start={part.ordered ? part.start : undefined}>
        {#each part.items as item}
          <li>{@render content(item.tokens)}</li>
        {/each}
      </svelte:element>
    {:else if part.type === "br"}
      <br />
    {:else if part.type === "text" && part.tokens}
      {@render content(part.tokens)}
    {:else if part.type === "escape" || part.type === "image"}
      {part.text}
    {:else if part.type === "link" || part.type === "blockquote"}
      {@render content(part.tokens)}
    {:else if part.type !== "space"}
      {part.raw}
    {/if}
  {/each}
{/snippet}

<div class="output">
  {@render content(tokens)}
</div>

<style>
  .output {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    row-gap: 0.8em;

    white-space: pre-wrap;
    font-synthesis: weight style;
  }

  .output :is(p, pre, ul, ol) {
    margin: 0;
    white-space: inherit;
  }

  .output :is(ul, ol) {
    padding-inline-start: 2.5ch;
  }

  li::marker {
    color: var(--copper);
  }
</style>
