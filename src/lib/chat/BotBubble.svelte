<script lang="ts">
  import { messages } from "$lib/i18n";
  import { getBot } from "./bot-context";

  const { comment, dismiss, returnToDesk } = getBot();
  const copy = $derived(messages().chat);
  let above = $state(false);
  const text = $derived.by(() => {
    if (!$comment) return "";
    if ($comment.kind === "hint") return copy.hints[$comment.key];

    const variants: Record<string, string> = copy.reactions[$comment.key];
    return variants[$comment.variant];
  });

  // A short viewport can put the launcher directly below the monitor controls.
  function avoidControls(node: HTMLElement) {
    const launcher = document.querySelector(".akur-bot-launcher");
    if (!launcher) return;

    const observer = new ResizeObserver(() => {
      const controls = document.querySelectorAll(".workspace button, .workspace.focused .screen");
      const bottom = launcher.getBoundingClientRect().top - 12;
      const top = bottom - node.offsetHeight;
      const left = node.getBoundingClientRect().left;
      above = Array.from(controls).some((control) => {
        const box = control.getBoundingClientRect();
        return box.right > left && box.bottom > top && box.top < bottom;
      });
    });
    observer.observe(node);
    return {
      destroy() {
        observer.disconnect();
        above = false;
      },
    };
  }
</script>

<div aria-live="polite" aria-atomic="true">
  {#if $comment}
    <div class="bubble" class:above class:reaction={$comment.kind === "reaction"} use:avoidControls>
      {#if $comment.kind === "hint"}
        <button class="message" onclick={returnToDesk} aria-label={text + " " + copy.returnToDesk}>
          {text}
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <path d="M8 14V2M3 7l5-5 5 5" />
          </svg>
        </button>
      {:else}
        <span class="message">
          {#if above}<strong>AKUR Bot</strong>{/if}
          {text}
        </span>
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
    position: fixed;
    z-index: 3;
    right: max(1.4rem, env(safe-area-inset-right));
    bottom: calc(max(1.4rem, env(safe-area-inset-bottom)) + 4rem);
    display: flex;
    align-items: center;
    max-width: min(19rem, 100vw - 2rem);
    border: 1px solid #775642;
    border-radius: 1rem 1rem 0.25rem 1rem;
    background: #191715;
    color: #f3e8d8;
    font-size: 0.925rem;
    line-height: 1.45;
  }

  .bubble.above {
    top: calc(var(--header-height) + 0.75rem);
    bottom: auto;
    border-radius: 1rem;
  }

  .reaction {
    pointer-events: none;
  }

  strong {
    display: block;
    color: var(--copper);
    font-size: 0.8rem;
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
      right: max(1rem, env(safe-area-inset-right));
      bottom: calc(max(1rem, env(safe-area-inset-bottom)) + 3.75rem);
      max-width: min(16rem, 100vw - 2rem);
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
