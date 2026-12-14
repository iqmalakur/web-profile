<script lang="ts">
  import { messages } from "$lib/i18n";
  import { getBot } from "./bot-context";

  const { comment, dismiss, returnToDesk } = getBot();
  const copy = $derived(messages().chat);
  const text = $derived.by(() => {
    if (!$comment) return "";
    if ($comment.kind === "hint") return copy.hints[$comment.key];

    const variants: Record<string, string> = copy.reactions[$comment.key];
    return variants[$comment.variant];
  });
</script>

<div aria-live="polite" aria-atomic="true">
  {#if $comment}
    <div class="bubble" class:reaction={$comment.kind === "reaction"}>
      {#if $comment.kind === "hint"}
        <button class="message" onclick={returnToDesk} aria-label={text + " " + copy.returnToDesk}>
          {text}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 14V2M3 7l5-5 5 5" />
          </svg>
        </button>
      {:else}
        <span class="message">{text}</span>
      {/if}
      <button class="dismiss" aria-label={copy.dismissComment} onclick={dismiss}>
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 4l8 8m0-8-8 8" />
        </svg>
      </button>
    </div>
  {/if}
</div>

<style>
  .bubble {
    position: absolute;
    right: calc(var(--size) / 2);
    bottom: calc(100% + 0.75rem);
    display: flex;
    align-items: center;
    width: max-content;
    max-width: min(19rem, 100vw - 4rem - env(safe-area-inset-right));
    border: 1px solid #775642;
    border-radius: 1rem 1rem 0.25rem 1rem;
    background: #191715;
    color: #f3e8d8;
    font-size: 0.925rem;
    line-height: 1.45;
  }

  .reaction {
    pointer-events: none;
  }

  button {
    background: transparent;
    color: inherit;
    border: none;
    cursor: pointer;
  }

  .message {
    padding: 0.8rem 0 0.8rem 1rem;
    text-align: left;
    text-wrap: pretty;
  }

  button.message {
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }

  svg {
    flex: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    fill: none;
  }

  .message svg, button:hover {
    color: var(--copper);
  }

  .dismiss {
    pointer-events: auto;
    display: grid;
    place-items: center;
    flex: 0 0 2.75rem;
    min-height: 2.75rem;
    color: var(--ash);
  }

  @media (max-width: 40rem) {
    .bubble {
      max-width: min(16rem, 100vw - 3.5rem - env(safe-area-inset-right));
    }
  }

  /* Keep the monitor's app buttons visible on narrow screens. */
  @media (max-width: 40rem) and (orientation: portrait) {
    :global(dialog[data-monitor]) .bubble {
      right: calc(100% + 0.75rem);
      bottom: 0;
      max-width: min(18rem, 100vw - 100% - 2.75rem - env(safe-area-inset-right));
    }
  }

  @media (max-height: 32rem), (max-width: 40rem) {
    :global(dialog[data-monitor]) .message {
      font-size: 0.825rem;
      padding-block: 0.3rem;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    .bubble {
      animation: appear 180ms ease-out;
    }
  }

  @keyframes appear {
    from { opacity: 0; transform: translateY(6px); }
  }
</style>
