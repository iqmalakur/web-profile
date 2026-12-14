<script lang="ts">
  import { messages } from "$lib/i18n";
  import { version } from "vite/package.json";
  import solver from "./cube/kociemba.ts?raw";
  import facelets from "./cube/facelets.ts?raw";
  import model from "./cube/model.ts?raw";

  let { openBrowser }: { openBrowser: () => void } = $props();

  const files = [
    { name: "kociemba.ts", source: solver },
    { name: "facelets.ts", source: facelets },
    { name: "model.ts", source: model },
  ];
  let current = $state.raw(files[0]);
  let lines = $derived(current.source.trimEnd().split(/\r?\n/).map(highlight));

  // Render source as text, including comments and comparison operators.
  function highlight(line: string) {
    const tokens = /\/\/.*|"(?:[^"\\]|\\.)*"|'[^']*'|\w+|[^\w"'/]+|./g;
    const keywords = /^(export|function|return|const|let|type|if|else|import|from|readonly|while|for|of|as)$/;

    return Array.from(line.matchAll(tokens), (match) => {
      const [text] = match;
      let color = "";
      if (text.startsWith("//")) color = "comment";
      else if (/^['"]/.test(text)) color = "string";
      else if (keywords.test(text)) color = "keyword";
      else if (/^[A-Z]|^(number|string|boolean)$/.test(text)) color = "type";
      else if (/^\d/.test(text)) color = "number";
      else if (/^\w/.test(text) && line[match.index + text.length] === "(") color = "call";
      else if (/^\w/.test(text)) color = "name";

      return { text, color };
    });
  }

  const desk = $derived(messages().desk);
</script>

<div class="editor">
  <div class="tabs" role="group" aria-label={desk.files}>
    {#each files as file (file.name)}
      <button
        type="button"
        aria-pressed={current === file}
        onclick={() => current = file}
      >
        <b aria-hidden="true">TS</b> {file.name}
      </button>
    {/each}
  </div>
  {#key current.name}
    <div
      class="source"
      role="textbox"
      aria-readonly="true"
      aria-multiline="true"
      aria-label={current.name}
      tabindex="0"
    >
      {#each lines as line, i (i)}
        <code data-number={i + 1}>
          <span>{#each line as token, j (j)}<span class={token.color}>{token.text}</span>{/each}</span>
        </code>
      {/each}
    </div>
  {/key}

  <section lang="en" class="terminal" aria-label="Terminal">
    <div class="panel-title">Terminal</div>
    <div class="prompt">$ npm run dev</div>
    <div><strong>VITE v{version}</strong> ready</div>
    <div>
      <strong>➜</strong> Local:
      <button type="button" onclick={openBrowser}>http://localhost:5173/</button>
    </div>
  </section>
</div>

<style>
  .editor {
    display: grid;
    height: 100%;
    grid-template-rows: 6cqw minmax(0, 1fr) 16.4cqw;
    background: #252833;
    color: #d9e1ee;
    font: 2.35cqw/1.42 var(--mono);
  }

  button {
    background: transparent;
    border: 0;
    padding: 0;
    cursor: pointer;
    color: inherit;
  }

  button:focus-visible, .source:focus-visible {
    outline-offset: -2px;
  }

  .tabs {
    display: flex;
    background: #191b23;
    font: 500 2.32cqw Inter, sans-serif;
    color: #b6bed2;
  }

  .tabs button {
    padding-inline: 2.4cqw;
    border-top: 0.34cqw solid transparent;
  }

  .tabs b {
    font-size: 2.05cqw;
    color: #73bcff;
    margin-right: 0.75cqw;
  }

  .tabs button:hover {
    background: #22252e;
  }

  .tabs button[aria-pressed="true"] {
    color: white;
    background: #252833;
    border-color: #75b7ff;
  }

  .source {
    margin: 0;
    padding: 1.25cqw 2cqw;
    overflow: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: #5c6477 transparent;
    user-select: text;
    -webkit-user-select: text;
  }

  code {
    display: grid;
    grid-template-columns: 3ch minmax(0, 1fr);
    column-gap: 1.7cqw;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    font: inherit;
  }

  code::before {
    content: attr(data-number);
    text-align: right;
    color: #909cb5;
    user-select: none;
  }

  .keyword { color: #e8a0ee; }
  .string { color: #fac095; }
  .type { color: #75dec8; }
  .number { color: #c9dc98; }
  .name { color: #a2d8ff; }
  .call { color: #f7d68d; }
  .comment { color: #9bb695; }

  .terminal {
    border-top: 1px solid #475060;
    background: #20232d;
    padding-inline: 2.5cqw;
    color: #e3e6f1;
    font-size: 2.62cqw;
    line-height: 1.3;
    white-space: nowrap;
  }

  .panel-title {
    width: fit-content;
    font: 600 1.96cqw/1.83 Inter, sans-serif;
    color: #c6d2ea;
    border-bottom: 0.25cqw solid #7ebfff;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 0.6cqw;
  }

  .prompt {
    color: #fff;
    margin-bottom: 0.3cqw;
  }

  strong {
    color: #68e399;
  }

  .terminal button {
    color: #70d7ff;
  }

  .terminal button:hover {
    text-decoration: underline;
  }

  @media (max-width: 35rem) {
    .editor {
      font-size: 2.5cqw;
      line-height: 1.32;
    }

    .tabs, .terminal {
      font-size: 2.85cqw;
    }
  }

  :global(dialog[data-monitor]) .editor {
    font-size: clamp(0.8125rem, 1.2vw, 1.125rem);
    line-height: 1.55;
    grid-template-rows: var(--monitor-top) minmax(0, 1fr) clamp(7.25rem, 22dvh, 12rem);
  }

  :global(dialog[data-monitor]) .tabs {
    margin-right: var(--monitor-top);
    overflow-x: auto;
    font-size: clamp(0.75rem, 1.1vw, 1rem);
    white-space: nowrap;
    scrollbar-width: thin;
  }

  :global(dialog[data-monitor]) .tabs button {
    padding-inline: clamp(0.55rem, 1.4vw, 1.4rem);
    border-top-width: 2px;
  }

  :global(dialog[data-monitor]) .tabs b {
    font-size: 0.85em;
    margin-right: 0.2rem;
  }

  :global(dialog[data-monitor]) .source {
    padding: 1rem 0.5rem;
  }

  :global(dialog[data-monitor]) code {
    column-gap: 1em;
  }

  :global(dialog[data-monitor]) .terminal {
    padding: 0.4rem 1rem;
    font-size: clamp(0.8rem, min(1.2vw, 2.8dvh), 1.1rem);
    line-height: 1.5;
    overflow: auto;
  }

  :global(dialog[data-monitor]) .panel-title {
    font-size: 0.75rem;
    border-bottom-width: 2px;
    margin-bottom: 0.45rem;
  }

  :global(dialog[data-monitor]) .prompt {
    margin: 0;
  }

  @media (max-width: 49rem) and (min-height: 32rem) {
    :global(dialog[data-monitor]) .editor {
      grid-template-rows: var(--monitor-top) minmax(0, 1fr) 12.5rem;
    }
  }

  @media (max-width: 26rem) {
    :global(dialog[data-monitor]) .tabs b {
      display: none;
    }

    :global(dialog[data-monitor]) .terminal {
      padding-inline: 0.5rem;
    }
  }
</style>
