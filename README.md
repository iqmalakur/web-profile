# AKUR Portfolio

The software engineering portfolio of Iqmal Akbar Kurnia. SvelteKit generates
the home page, project catalog, and project details as static HTML.

## Local development

Use a Node.js release supported by Vite and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm test:chat
pnpm test:cube
pnpm build
pnpm test:i18n
pnpm preview
```

## AKUR Bot

The terminal works without a key. Press `/` to open it and focus the input
without changing your draft. Type `/` in the input for command suggestions.
`/about`, `/experience`, `/projects`, `/skills`, and `/contact` show information in the terminal.
`/goto experience` jumps to the timeline. `/goto projects` moves to the work section.
`/clear` clears the conversation.
Minimizing keeps the conversation in memory. Reloading discards it.

Edit public details in `src/lib/content/profile.ts`. Add a field under
`profile.contacts` to register a contact for the AI prompt, masking,
substitution and `/contact`. Leave `value` empty to hide it. Only use
public values since the browser bundle contains them.

```ts
mastodon: { type: "social", label: "Mastodon", value: "https://example.social/@yourhandle" },
booking: { type: "url", label: "Calendar", context: "bookingPage", value: "https://example.org/book" },
```

The key sets the placeholder. The examples produce `mastodonProfile` → `{mastodon}`
and `bookingPage` → `{booking}` in the prompt. Use lowercase keys with underscores.
The optional `context` overrides the prompt field name. Supported types are
`email`, `phone`, `domain` (hostname only), `text`, `url` and `social`.
Social profiles also appear in the footer and mobile menu. Use `url` for
a link that should only appear in chat.

To enable AI responses, copy `.env.example` to `.env`, set `GEMINI_API_KEY`
and restart the dev server. `GEMINI_MODEL` is optional. Vite serves
`/api/chat` in development and preview. On Vercel, configure the same server
environment variables and redeploy to use `api/chat.ts`. Serving the
`build/` directory alone only supports local commands.

Opening the terminal checks availability with `GET /api/chat` without
contacting Google. The Vercel function checks the country again on POST.
The allowlist lives in `src/lib/server/regions.ts`. If a country is outside
the list or cannot be determined, visitors can still use slash commands.
The local Vite server runs without Vercel geolocation.

AKUR Bot can suggest opening the monitor or Chrome and react to actions
such as switching off the lamp or solving the cube. Each hint appears only
if the feature is untried and the hint is new to you. Clicking the hint
takes you back to the desk. Hints and reactions run locally.
Local storage remembers completed actions, hints shown and the last wording
used for each reaction. Session storage tracks the reaction cooldown.
If storage is unavailable, AKUR Bot keeps its memory for the current page load.

Natural-language questions, including the example buttons, use Gemini.
The server builds context from the public portfolio, the active section or
project ID and up to five recent AI exchanges. Only AI questions can carry
desk activity to Gemini. When available, it receives eight yes-or-no values
for rotating the desk, opening the monitor, opening Chrome, interacting with
the lamp, interacting with the plant, scrambling the cube, solving it
automatically and solving it by hand. Suggested destinations are
resolved to local links and opened only when the visitor clicks them.
The browser and server mask recognized details before forwarding messages.
Only public profile and organization tokens are restored for display. Filtering can miss
personal information in free text. Avoid sending private or confidential data.

Review the [Gemini API terms](https://ai.google.dev/gemini-api/terms)
before enabling public access. The terminal includes an age notice and a
bilingual privacy policy. The notice does not verify the visitor's age.
Run `pnpm test:chat` for offline tests with simulated provider responses.
The in-memory limit of 10 requests per minute per client applies separately
to each server instance. Use platform controls for a shared limit.

## Languages

Indonesian is the default and uses unprefixed URLs, such as `/projects/panara`.
English uses `/en`, for example `/en/projects/panara`. Both languages share
the same Svelte routes.
The language switch preserves the current page, query string, and fragment.

Edit interface copy in `src/lib/i18n/en.ts` and `src/lib/i18n/id.ts`.
Project descriptions, labels, and image alt text use
`{ en: "...", id: "..." }` alongside shared content in `src/lib/content/`.
The Skills & Tools section uses the same English terms in both languages.
Run `pnpm test:i18n` after building to check the generated HTML in both languages.

## Update content

- Edit `src/lib/content/experience.ts` to update the timeline and AKUR Bot together.
  Entries appear in array order. Use a unique role ID, `YYYY-MM` dates and no
  `end` for ongoing work. Write summaries and any highlights in both languages.
  Omit `tools` or `website` when unavailable.
- Reuse the same organization and stable key for multiple roles. Assign new
  organizations a unique `company_N` or `institution_N` key with a numeric suffix.
  List common name variants in `aliases` for masking. The AI receives organization
  tokens, dates and public descriptions. Keep client names and private details out.
- Edit `src/lib/content/projects.ts` to add or update a project.
- Keep the project ID stable after release. It forms the URL `/projects/<id>`.
- Add a name, summary, cover image, and meaningful alternative text.
- Add optional technology tags, screenshots, screencasts, and labeled links.
- Add captions to screencasts that contain speech.
- Put media in `static/portfolio/`. Reference it with a path starting with `/portfolio/`.
- Put project IDs in `highlightedIds` in the order they should appear on the home page.
- Edit `src/lib/content/skills.ts` to manage the skill groups.

The header uses the original static AKUR brand mark. The desktop scene and
TogetherSafe illustration load Three.js when visible. Visitors with reduced
motion or without WebGL see static artwork. The monitor displays the cube's
TypeScript source and a simulated Vite terminal. Its Chrome view runs the
3D cube directly in Svelte, including with the static desk image.

Drag a center tile or the background to rotate the view. Swipe another tile
to turn a layer. With the cube focused, the arrow keys rotate the view and
F, B, R, L, U and D turn faces. Hold Shift to reverse a turn. Scramble shuffles
the cube. Solve reads the current stickers and uses the Kociemba two-phase
solver in [cubejs](https://github.com/ldez/cubejs). The editor shows the same
TypeScript source used by the worker.

## Cube solver

`pnpm build` generates the move and pruning tables in `kociemba.bin` before
Vite builds the site. The binary is ignored by Git. `pnpm dev` generates it
when missing. Run `pnpm test:cube` on Node 22.6+ to regenerate and test it.

The home page starts a worker after the window load event. It fetches the
hashed binary using the browser HTTP cache. Each proposed solution is checked
against the 3D model before animation. While the worker loads, or if loading
or solving fails, Solve reverses the recorded moves. Playback is capped at
two seconds, separate from the worker's 2.5 second search timeout.

## Deployment

Vercel Hobby serves the static output in `build/` using `vercel.json`.
Deploy a commit to publish changes. The output includes all project pages,
fonts, images, and videos. Each detail URL works when opened directly.
