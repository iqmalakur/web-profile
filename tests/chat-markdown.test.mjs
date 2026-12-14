import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { createServer } from "vite";
import { parseAnswer } from "../src/lib/chat/conversation.ts";

let vite;
let renderAnswer;

before(async () => {
  vite = await createServer({
    configFile: false,
    cacheDir: "node_modules/.vite-chat-tests",
    plugins: [svelte({ configFile: false })],
    server: { middlewareMode: true, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    logLevel: "error",
  });

  const { render } = await vite.ssrLoadModule("svelte/server");
  const { default: ChatAnswer } = await vite.ssrLoadModule("/src/lib/chat/ChatAnswer.svelte");
  renderAnswer = (text) => {
    const { body } = render(ChatAnswer, { props: { text } });
    return body.replace(/<!--.*?-->/g, "");
  };
});

after(() => vite?.close());

test("renders emphasis while keeping the navigation button separate", () => {
  const raw = "{nickname} adalah *software engineer*.\n\n" +
    "Ia bekerja di *frontend* dan *backend*.\n[[go:about]]";
  const { answer, links } = parseAnswer(raw, "id");

  const html = renderAnswer(answer);

  assert.match(html, /Iqmal adalah <em[^>]*>software engineer<\/em>\./);
  assert.match(html, /<em[^>]*>frontend<\/em> dan <em[^>]*>backend<\/em>\./);
  assert.equal(html.match(/<p\b/g)?.length, 2);
  assert.doesNotMatch(html, /\*|\[\[go:/);
  assert.equal(links[0].href, "/id#about");
});

test("renders lists with nested emphasis and literal inline code", () => {
  const answer = "* **Proyek _terbaru_**\n* Coba `*contoh*`.";

  const html = renderAnswer(answer);

  assert.match(html, /<ul\b/);
  assert.equal(html.match(/<li\b/g)?.length, 2);
  assert.match(html, /<strong[^>]*>Proyek <em[^>]*>terbaru<\/em><\/strong>/);
  assert.match(html, /<code[^>]*>\*contoh\*<\/code>/);
});

test("model markup cannot insert HTML, clickable links or images", () => {
  const answer = "Baca [profil](https://example.org) ![foto](/photo.png) <img src=x>";

  const html = renderAnswer(answer);

  assert.match(html, /Baca profil foto &lt;img src=x/);
  assert.doesNotMatch(html, /<(a|img)\b|https:|photo\.png/);
});
