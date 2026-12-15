<script lang="ts">
  import { onDestroy, tick } from "svelte";
  import { goto } from "$app/navigation";
  import BrandMark from "$lib/brand/BrandMark.svelte";
  import { page } from "$app/state";
  import { locale, messages } from "$lib/i18n";
  import ChatAnswer from "./ChatAnswer.svelte";
  import BotBubble from "./BotBubble.svelte";
  import { getBot } from "./bot-context";
  import { activeDestination, completions, localReply } from "./commands";
  import { availability, chatPayload, parseAnswer, type Availability, type Turn } from "./conversation";
  import "./terminal.css";

  let { section }: { section: string } = $props();
  const botName = "AKUR Bot";
  const bot = getBot();
  const { blink, monitor } = bot;
  const shortcuts = ["about", "experience", "projects", "skills", "contact"] as const;
  const copy = $derived(messages().chat);
  let dock: HTMLDivElement;
  let launcher: HTMLButtonElement;
  let panel: HTMLDialogElement;
  let opening = false;
  let input = $state<HTMLInputElement>();
  let log: HTMLDivElement;
  let draft = $state("");
  let turns = $state<Turn[]>([]);
  let request = $state<AbortController>();
  let policy: HTMLDialogElement;
  let status = $state<Availability | "checking">("checking");
  const enabled = $derived(status === "available");
  const prompt = $derived(enabled || status === "checking" ? copy.prompt : copy.localPrompt);
  const notice = $derived(status === "restricted" ? copy.restricted :
    status === "unknown" ? copy.unknownRegion : status === "checking" ? copy.checking : copy.unavailable);
  let check: Promise<Availability> | undefined;
  let selected = $state(0);
  const options = $derived(completions(draft, locale()));

  async function refreshStatus() {
    status = "checking";
    const pending = availability();
    check = pending;
    const result = await pending;
    if (check === pending) status = result;
  }

  // A native modal makes all elements outside it inert, including fixed buttons.
  $effect(() => {
    if (!$monitor) return;
    $monitor.append(dock);
    return () => panel.before(dock);
  });

  function trackVisualViewport(dialog: HTMLDialogElement) {
    const viewport = window.visualViewport;
    if (!viewport) return;

    const update = () => {
      const { height, offsetTop } = viewport;
      if (!height) return;

      // The keyboard can resize and pan the visible area within the layout viewport.
      const top = Math.max(0, offsetTop);
      const bottom = Math.max(0, window.innerHeight - top - height);
      dialog.style.setProperty("--akur-viewport-top", `${top}px`);
      dialog.style.setProperty("--akur-viewport-bottom", `${bottom}px`);
      dialog.style.setProperty("--akur-viewport-height", `${height}px`);
    };

    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    window.addEventListener("resize", update);

    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }

  async function open() {
    if (opening || panel.open) return;
    bot.dismiss();
    const modal = $monitor;
    if (modal?.open) {
      opening = true;
      await new Promise<void>((resolve) => {
        modal.addEventListener("close", () => resolve(), { once: true });
        if (modal.requestClose) modal.requestClose();
        else modal.close();
      });
      await tick();
      opening = false;
      launcher.focus({ preventScroll: true });
    }
    panel.showModal();
    input?.focus({ preventScroll: true });
    if (!request) void refreshStatus();
  }

  function openShortcut(event: KeyboardEvent) {
    if (event.key !== "/" || event.defaultPrevented || event.isComposing || event.repeat) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (document.querySelector("dialog[open]:not([data-monitor])")) return;

    const target = event.composedPath()[0];
    if (target instanceof HTMLElement && (
      target.isContentEditable || target.closest('input, textarea, select, [role="textbox"], [role="combobox"]')
    )) return;

    event.preventDefault();
    open();
  }

  function clear() {
    request?.abort();
    request = undefined;
    turns = [];
    draft = "";
    selected = 0;
    void tick().then(() => input?.focus());
  }

  onDestroy(() => request?.abort());

  async function scrollToEnd() {
    await tick();
    log.scrollTop = log.scrollHeight;
  }

  async function submit(value = draft) {
    const question = value.trim();
    if (!question || request) return;
    const lang = locale();
    const reply = localReply(question, lang);
    if (reply?.clear) return clear();
    if (reply?.navigate) {
      draft = "";
      selected = 0;
      panel.close();
      await goto(reply.navigate);
      return;
    }

    if (!reply && status === "checking") return;
    const active = activeDestination(page.url.pathname, section);
    const payload = !reply && enabled
      ? chatPayload(question, turns, lang, active, bot.snapshot())
      : undefined;
    draft = "";
    selected = 0;
    void tick().then(() => input?.focus({ preventScroll: true }));
    turns.push({ question, answer: reply?.text ?? (payload ? "" : copy.localHint), links: reply?.links });
    const turn = turns[turns.length - 1];
    void scrollToEnd();
    if (!payload) return;

    const controller = new AbortController();
    request = controller;
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!response.ok || !response.body) {
        turn.answer = response.status === 429 ? copy.limited : copy.unavailable;
        if (response.status === 403 || response.status === 503) void refreshStatus();
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let answer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        const follow = log.scrollHeight - log.clientHeight - log.scrollTop < 48;
        answer += value;
        turn.answer = parseAnswer(answer, lang, true).answer;
        if (follow) await scrollToEnd();
      }
      const result = parseAnswer(answer, lang);
      if (!result.answer && !result.links.length) throw new Error("Empty response");
      const follow = log.scrollHeight - log.clientHeight - log.scrollTop < 48;
      turn.answer = result.answer;
      turn.links = result.links;
      turn.remote = !!result.answer;
      if (follow) await scrollToEnd();
    } catch {
      const reason = controller.signal.aborted ? copy.interrupted : copy.unavailable;
      turn.answer = [turn.answer, reason].filter(Boolean).join("\n");
    } finally {
      if (request === controller) request = undefined;
    }
  }

  function complete(command: string) {
    draft = command === "/goto" ? "/goto " : command;
    selected = 0;
    input?.focus();
  }

  function handleKey(event: KeyboardEvent) {
    event.stopPropagation();
    if (event.key === "/" && event.repeat) event.preventDefault();
    if (event.isComposing || !options.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      selected = (selected + (event.key === "ArrowUp" ? -1 : 1)) % options.length;
      panel.querySelector(`#akur-bot-option-${selected}`)?.scrollIntoView({ block: "nearest" });
    } else if (event.key === "Tab" && !event.shiftKey && draft !== options[selected].command) {
      event.preventDefault();
      complete(options[selected].command);
    } else if (event.key === "Enter" && draft !== "/goto") {
      event.preventDefault();
      void submit(options[selected].command);
    } else if (event.key === "Escape") {
      event.preventDefault();
      draft = "";
      selected = 0;
    }
  }
</script>

<svelte:window onkeydown={openShortcut} />

{#snippet terminalIcon()}
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="m4 5 7 7-7 7" />
    <path class="cursor" d="M13 19h7" />
  </svg>
{/snippet}

<div class="akur-bot-dock" bind:this={dock}>
  <BotBubble />
  <button class="akur-bot-launcher" aria-haspopup="dialog" aria-label={botName}
    aria-keyshortcuts="/" bind:this={launcher} onclick={open}>
    {#key $blink}
      {@render terminalIcon()}
    {/key}
    <span>{botName}</span>
  </button>
</div>

<dialog class="akur-bot-terminal" bind:this={panel} aria-label={botName} {@attach trackVisualViewport}
  onclick={(event) => { if (event.target === panel) panel.close(); }}
  onkeydown={(event) => event.stopPropagation()}>
  <div class="terminal-body">
    <header>
      {@render terminalIcon()} <strong>{botName}</strong>
      <button aria-label={copy.clear} title={copy.clear} onclick={clear}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          stroke-linecap="round" stroke-width="1.7" aria-hidden="true">
          <path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>
        </svg>
      </button>
      <button aria-label={copy.minimize} title={copy.minimize} onclick={() => panel.close()}>−</button>
    </header>
    <div class="transcript" bind:this={log}>
      {#if !turns.length}
        <div class="welcome">
          <div class="signature"><BrandMark /> <span>{enabled || status === "checking" ? copy.title : copy.localTitle}</span></div>
          {#if enabled}
            <p>{copy.intro}</p>
            {#each copy.examples as example (example)}
              <button onclick={() => submit(example)}><span aria-hidden="true">↳</span>{example}</button>
            {/each}
          {:else if status !== "checking"}
            <p role="status">{notice}</p>
            {#each shortcuts as command}
              <button onclick={() => submit("/" + command)}>
                <span>/{command}</span>{copy.commands[command]}
              </button>
            {/each}
          {/if}
        </div>
      {/if}
      <div role="log" aria-live="polite" aria-busy={!!request}>
        {#each turns as turn}
          <div class="question"><span aria-hidden="true">❯</span>{turn.question}</div>
          <div class="answer"><span aria-hidden="true">●</span>
            <div>
              {#if turn.answer}
                <ChatAnswer text={turn.answer} />
              {:else if !turn.links?.length}
                <span role="status">{copy.thinking}</span>
              {/if}
              {#each turn.links ?? [] as link}
                {@const url = new URL(link.href, page.url)}
                {@const external = /^https?:$/.test(url.protocol) && url.origin !== page.url.origin}
                <a
                  class:destination={turn.remote || !turn.answer}
                  href={link.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener" : undefined}
                  onclick={() => panel.close()}
                >{link.label} ↗</a>
              {/each}
            </div>
          </div>
        {/each}
      </div>
    </div>
    {#if options.length}
      <div class="suggestions" id="akur-bot-commands" role="listbox" aria-label={copy.commands.help}>
        {#each options as option, index (option.command)}
          <button type="button" id="akur-bot-option-{index}" role="option" aria-selected={selected === index}
            tabindex="-1" onclick={() => option.command === "/goto" ? complete("/goto") : submit(option.command)}>
            <strong>{option.command}</strong>{option.description}
          </button>
        {/each}
      </div>
    {/if}
    <form onsubmit={(event) => { event.preventDefault(); void submit(); }}>
      <div class="prompt">
        <span aria-hidden="true">❯</span>
        <input bind:this={input} bind:value={draft} aria-label={prompt} placeholder={prompt}
          role="combobox" aria-autocomplete="list" aria-expanded={options.length > 0}
          aria-controls={options.length ? "akur-bot-commands" : undefined}
          aria-activedescendant={options.length ? "akur-bot-option-" + selected : undefined}
          maxlength="500" autocomplete="off" autocapitalize="sentences" enterkeyhint="send"
          oninput={() => selected = 0} onkeydown={handleKey} />
        {#if request}
          <button type="button" aria-label={copy.stop} onclick={() => request?.abort()}>■</button>
        {:else}
          <button type="submit" disabled={!draft.trim() || (status === "checking" && !draft.trimStart().startsWith("/"))} aria-label={copy.send}>↑</button>
        {/if}
      </div>
      <div class="hint">
        <button class="help" type="button" onclick={() => submit("/help")}>/help</button>
        <span role="status">
          {enabled ? copy.notice : turns.length || status === "checking" ? notice : copy.localHint}
          {#if status !== "checking"}
            <button class="policy-link" type="button" aria-haspopup="dialog" onclick={() => policy.showModal()}>
              {enabled ? copy.learnMore : copy.privacy.title}
            </button>
          {/if}
        </span>
      </div>
    </form>
  </div>
</dialog>

<dialog class="akur-bot-terminal akur-bot-policy" bind:this={policy} aria-labelledby="akur-bot-privacy-title"
  onclick={(event) => { if (event.target === policy) policy.close(); }}
  onkeydown={(event) => event.stopPropagation()}>
  <div class="terminal-body">
    <header>
      {@render terminalIcon()} <strong id="akur-bot-privacy-title">{copy.privacy.title}</strong>
      <button aria-label={copy.privacy.close} onclick={() => policy.close()}>×</button>
    </header>
    <div class="transcript">
      {#each copy.privacy.sections as item}
        <h3>{item.title}</h3>
        <p>{item.body}</p>
      {/each}
      <a href="https://aistudio.google.com/docs/terms" target="_blank" rel="noreferrer">{copy.privacy.terms} ↗</a>
      <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">{copy.privacy.google} ↗</a>
    </div>
  </div>
</dialog>
