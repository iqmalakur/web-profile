# AKUR Bot handoff

AKUR Bot is the portfolio assistant. AKUR remains Iqmal’s personal brand.
The terminal and the interactive desk share exploration history. The browser
chooses and displays all spontaneous comments, even when AI chat is unavailable.

## Where to make changes

| Area | Entry points | Responsibility |
| --- | --- | --- |
| Layout | `src/routes/+layout.svelte`, `src/lib/chat/bot-context.ts` | Own the controller, detect intentional scrolling, cancel pending comments and restart the cursor blink. |
| Desk | `src/lib/scenes/Workspace.svelte`, `src/lib/scenes/desk/Monitor.svelte`, `src/lib/scenes/desk/cube/Cube.svelte` | Report actions after they occur. Hovering over the plant and scrolling vertically do not count. |
| Memory and selection | `src/lib/chat/exploration.ts`, `src/lib/chat/comments.ts` | Validate stored data, track puzzle rounds, select hints and enforce reaction limits. |
| Terminal | `src/lib/chat/AkurBot.svelte`, `src/lib/chat/BotBubble.svelte`, `src/lib/chat/terminal.css` | Handle keyboard access, bubble placement, dismissal and motion. |
| Copy | `src/lib/i18n/id.ts`, `src/lib/i18n/en.ts` | Keep hint and reaction IDs aligned. Each locale has five hints and three variants per reaction. |
| AI chat | `src/lib/chat/conversation.ts`, `src/lib/server/assistant.ts`, `src/lib/server/prompts.ts` | Build the request, validate the snapshot and guide Gemini using conditional examples. |

## When the bot speaks

After someone scrolls down past the desk and pauses for 2.5 seconds, the bot
can show one seven-second hint per tab session. It checks rotation, monitor,
Chrome, lamp and plant in that order. It skips unavailable controls, actions
already tried and hints already shown. Activating a hint scrolls back to the desk.
The original hero labels keep their own display rules.

| Eligible reaction | Chance | Trigger |
| --- | ---: | --- |
| Lamp off | 40% | Switch off the lamp. Another recorded action cancels the 1.2-second delay. |
| Lamp burst | 85% | Toggle the lamp five times in four seconds. |
| Plant burst | 75% | Activate the plant three times in four seconds. |
| Automatic solve | 80% | Finish either the Kociemba solver or reverse fallback. |
| Manual win | 100% | Finish a scrambled round by hand. Undoing an isolated turn does not qualify. |

Reactions last 4.5 seconds. Hints and reactions share a 45-second cooldown.
The tab allows two ordinary reactions, each type at most once. A manual win
can bypass the cap and cooldown once per session, then restarts the cooldown.
Opening a dialog or hiding the tab cancels comments. Suppressed comments
are never queued. Use the deterministic tests to check probability boundaries.

## Storage and privacy

| Store | Key | Contents |
| --- | --- | --- |
| Local | `akur-bot:exploration` | Eight completed-action flags shared across visits and languages. |
| Local | `akur-bot:comments` | Hints shown and the last variant ID per reaction. |
| Session | `akur-bot:session` | Hint use, reaction types shown and cooldown expiry for the tab. |

If storage is blocked, the current page keeps an in-memory copy. For a fresh
test, use an isolated browser context or remove only these three keys on the
test origin and reload. To retain exploration while resetting the tab limits,
remove only the session key and reload. The terminal’s `/clear` clears chat
history independently of desk activity.

Only natural-language AI requests, including suggested questions, send the
optional `exploration` object to `POST /api/chat`. Its exact boolean fields are
`rotate`, `monitor`, `chrome`, `lamp`, `plant`, `scramble`, `autoSolve` and
`manualSolve`. The server accepts an absent snapshot and rejects malformed
or extra fields inside it with HTTP 400. Missing history is unknown. A false
flag means the browser has no record of that action. Shared browsers can
reflect more than one visitor.

## Verification and release

Run `pnpm check`, `pnpm test:chat`, `pnpm test:cube`, `pnpm build` and then
`pnpm test:i18n`. The language tests inspect generated HTML. Run `pnpm dev`
for a browser check on both `/` and `/id`.

1. Press `/` outside an editor. The terminal opens with the draft intact.
   Type `/help` inside it. Only the availability check should use the network.
2. Start fresh, scroll past the desk and pause. Activate the hint, then reload
   and repeat. Expect no second hint. A direct anchor or project CTA should
   skip the hint. With reduced motion, expect a static desk and working monitor.
3. Trigger a reaction. Check three cursor blink cycles with motion enabled.
   Switch languages while it is visible. The same variant keeps its expiry.
   On a narrow screen, the bubble can move below the header to clear desk controls.
4. Inspect a simulated AI request after interacting with the desk. Verify the
   eight booleans and the absence of gesture logs, wording and cooldown times.

The automated suites and browser checks used simulated AI responses. Live
Gemini answer quality remains unverified. The existing server-side
`GEMINI_API_KEY` and optional `GEMINI_MODEL` still apply. No new environment
variables or migrations are required. Vite reports a 570.8 kB client chunk
before gzip. The build completes successfully.
