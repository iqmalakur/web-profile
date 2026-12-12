# AKUR Portfolio

The software engineering portfolio of Iqmal Akbar Kurnia. SvelteKit generates
the home page, project catalog, and project details as static HTML.

## Local development

Use a Node.js release supported by Vite and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm test:cube
pnpm build
pnpm test:i18n
pnpm preview
```

## Languages

English uses the original URLs. Indonesian adds `/id` before each path, for
example `/id/projects/panara`. Both languages share the same Svelte routes.
The language switch preserves the current page, query string, and fragment.

Edit interface copy in `src/lib/i18n/en.ts` and `src/lib/i18n/id.ts`.
Project descriptions, labels, and image alt text use
`{ en: "...", id: "..." }` alongside shared content in `src/lib/content/`.
The Skills & Tools section uses the same English terms in both languages.
Run `pnpm test:i18n` after building to check the generated HTML in both languages.

## Update content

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
