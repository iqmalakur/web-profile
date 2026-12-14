<script lang="ts">
  import { messages } from "$lib/i18n";
  import { onMount } from "svelte";

  type App = "code" | "chrome";

  let { active, onSelect }: {
    active: App;
    onSelect: (app: App) => void;
  } = $props();

  let now = $state<Date>();
  const minute = 60_000;

  onMount(() => {
    let timer: number | undefined;

    function syncClock() {
      window.clearTimeout(timer);
      if (document.hidden) return;

      now = new Date();
      timer = window.setTimeout(syncClock, minute - now.getTime() % minute);
    }

    syncClock();
    document.addEventListener("visibilitychange", syncClock);
    window.addEventListener("pageshow", syncClock);
    window.addEventListener("focus", syncClock);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", syncClock);
      window.removeEventListener("pageshow", syncClock);
      window.removeEventListener("focus", syncClock);
    };
  });

  const desk = $derived(messages().desk);
</script>

<div class="taskbar">
  <div class="apps" role="group" aria-label={desk.apps}>
    <button
      type="button"
      aria-label="VS Code"
      aria-pressed={active === "code"}
      onclick={() => onSelect("code")}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path fill="#0066b8" d="M24 2 1.8 22.5 5 25.4 24 10.2Z" />
        <path fill="#1685d7" d="M5 6.5 1.8 9.5 24 30v-8.2Z" />
        <path fill="#32aff0" d="M24 2 31 5.4v21.2L24 30Z" />
      </svg>
    </button>

    <button
      type="button"
      aria-label="Chrome"
      aria-pressed={active === "chrome"}
      onclick={() => onSelect("chrome")}
    >
      <svg viewBox="1 1 30 30" aria-hidden="true">
        <path
          fill="#e94842"
          d="M3.88 9a14 14 0 0 1 24.24 0H16v7l-6.06 3.5Z"
        />
        <path
          fill="#ffcb42"
          d="M28.12 9a14 14 0 0 1-12.12 21l6.06-10.5L16 16V9Z"
        />
        <path
          fill="#32a75e"
          d="M16 30A14 14 0 0 1 3.88 9l6.06 10.5L16 16l6.06 3.5Z"
        />
        <circle cx="16" cy="16" r="7.45" fill="#f0f5ff" />
        <circle cx="16" cy="16" r="6.15" fill="#388de9" />
      </svg>
    </button>
  </div>

  {#if now}
    <time class="clock" datetime={now.toISOString()}>
      <span class="hour">
        {now.toLocaleTimeString(desk.clockLocale, {
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        })}
      </span>
      <span class="date">
        {now.toLocaleDateString(desk.clockLocale, {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })}
      </span>
    </time>
  {/if}
</div>

<style>
  .taskbar {
    box-sizing: border-box;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    width: 100%;
    height: 100%;
    border-top: 0.14cqw solid #515761;
    background: linear-gradient(178deg, #2f343c, #22262d 75%);
    color: #f4f6f9;
  }

  .apps {
    grid-column: 2;
    display: flex;
    gap: 0.7cqw;
  }

  button {
    position: relative;
    display: grid;
    place-items: center;
    min-width: 12cqw;
    height: 100%;
    margin: 0;
    padding: 0 0 0.6cqw;
    border: 0;
    border-radius: 1.35cqw;
    background: transparent;
    cursor: pointer;
  }

  button:hover,
  button[aria-pressed="true"] {
    background: #e3efff1c;
  }

  button:focus-visible {
    outline: max(1px, 0.23cqw) solid #bbdafa;
    outline-offset: -0.47cqw;
  }

  button[aria-pressed="true"]::after {
    position: absolute;
    bottom: 0.52cqw;
    left: 50%;
    width: 3.45cqw;
    height: 0.47cqw;
    border-radius: 100vw;
    background: #8bc9fd;
    content: "";
    translate: -50%;
  }

  svg {
    display: block;
    width: 6.4cqw;
    height: 6.4cqw;
    filter: drop-shadow(0 0.15cqw 0.23cqw #090d16a8);
    pointer-events: none;
  }

  .clock {
    grid-column: 3;
    align-self: center;
    justify-self: end;
    display: grid;
    gap: 0.3cqw;
    padding-inline: 2.15cqw;
    font-family: "Segoe UI", Inter, sans-serif;
    font-variant-numeric: tabular-nums;
    line-height: 1.05;
    text-align: right;
    white-space: nowrap;
  }

  .hour {
    font-size: 3.1cqw;
    font-weight: 600;
  }

  .date {
    color: #cbd2dc;
    font-size: 2.45cqw;
  }

  :global(dialog[data-monitor]) .taskbar {
    border-width: 1px;
  }

  :global(dialog[data-monitor]) .apps {
    gap: 0.4rem;
  }

  :global(dialog[data-monitor]) button {
    min-width: var(--monitor-bar);
    padding-bottom: 0.2rem;
    border-radius: 0.5rem;
  }

  :global(dialog[data-monitor]) button[aria-pressed="true"]::after {
    width: 1.2rem;
    height: 0.16rem;
    bottom: 0.2rem;
  }

  :global(dialog[data-monitor]) svg {
    width: calc(var(--monitor-bar) * 0.6);
    height: auto;
  }

  :global(dialog[data-monitor]) .clock {
    gap: 0.16rem;
    padding-inline: 1rem;
  }

  :global(dialog[data-monitor]) .hour {
    font-size: 0.9rem;
  }

  :global(dialog[data-monitor]) .date {
    font-size: 0.75rem;
  }
</style>
