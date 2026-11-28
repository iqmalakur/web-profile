# AKUR Portfolio

The software engineering portfolio of Iqmal Akbar Kurnia. SvelteKit generates
the home page, project catalog, and project details as static HTML.

## Local development

Use a Node.js release supported by Vite and the pnpm version in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm build
pnpm preview
```

## Update content

- Edit `src/lib/content/projects.ts` to add or update a project.
- Keep the project ID stable after release. It forms the URL `/projects/<id>`.
- Add a name, summary, cover image, and meaningful alternative text.
- Add optional technology tags, screenshots, screencasts, and labeled links.
- Add captions to screencasts that contain speech.
- Put media in `static/portfolio/`. Reference it with a path starting with `/portfolio/`.
- Put project IDs in `highlightedIds` in the order they should appear on the home page.
- Edit `src/lib/content/skills.ts` to manage the skill groups.

The hero uses the original AKUR SVG geometry and GSAP timeline. The hero
circuit and TogetherSafe illustration load Three.js when visible. Visitors
with reduced motion or without WebGL receive the static artwork.

## Deployment

Vercel Hobby serves the static output in `build/` using `vercel.json`.
Deploy a commit to publish changes. The output includes all project pages,
fonts, images, and videos. Each detail URL works when opened directly.
