import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { experiences, formatPeriod } from "../src/lib/content/experience.ts";
import { profile } from "../src/lib/content/profile.ts";
import { projects } from "../src/lib/content/projects.ts";
import { skillGroups } from "../src/lib/content/skills.ts";
import { en } from "../src/lib/i18n/en.ts";
import { id } from "../src/lib/i18n/id.ts";

const pages = ["", "/projects", ...projects.map((project) => `/projects/${project.id}`)];

const hintKeys = ["monitor", "chrome"];
const reactionKeys = {
  rotate: ["angle", "side", "spot"],
  rotateBurst: ["dizzy", "coffee", "ride"],
  monitor: ["code", "tab", "review"],
  chrome: ["turn", "game", "timer"],
  lampOn: ["light", "morning", "plant"],
  lampOff: ["power", "night", "glow"],
  lampBurst: ["morse", "switch", "blink"],
  plant: ["water", "hello", "breeze"],
  plantBurst: ["innocent", "sun", "wind"],
  scramble: ["first", "challenge", "white"],
  scrambleBurst: ["enough", "mix", "lucky"],
  autoSolve: ["algorithm", "button", "rematch"],
  manualSolve: ["respect", "teacher", "sides"],
};

for (const [lang, text] of Object.entries({ en, id })) {
  const prefix = lang === "id" ? "/id" : "";

  test(`${lang} has the complete, distinct AKUR Bot comment inventory`, () => {
    const { hints, reactions } = text.chat;
    const lines = [...Object.values(hints), ...Object.values(reactions).flatMap(Object.values)];

    assert.deepEqual(Object.keys(hints), hintKeys);
    assert.deepEqual(Object.keys(reactions), Object.keys(reactionKeys));
    for (const [key, variants] of Object.entries(reactionKeys)) {
      assert.deepEqual(Object.keys(reactions[key]), variants);
    }
    assert.ok(lines.every((line) => line.trim().length > 0));
    assert.equal(new Set(lines.map((line) => line.trim())).size, 41);
    assert.match(hints.chrome, /Chrome/);
    assert.doesNotMatch(hints.chrome, /rubik|cube|kubus/i);
    const { algorithm, button, rematch } = reactions.autoSolve;
    assert.match(algorithm, lang === "id" ? /coba sendiri\?/ : /try it yourself\?/);
    assert.match(button, lang === "id" ? /Berani coba/ : /Up for a round/);
    assert.ok(button.includes(`“${text.cube.solve}”`));
    assert.match(rematch, lang === "id" ? /giliran kamu/ : /Your turn to solve/);
  });

  for (const path of pages) {
    const url = prefix + path || "/";

    test(`${url} has localized content and matching language links`, async () => {
      const file = url === "/" ? "/index" : url;
      const project = projects.find((item) => path === `/projects/${item.id}`);

      const html = await readFile(new URL(`../build${file}.html`, import.meta.url), "utf8");

      assert.ok(html.includes(`<html lang="${lang}">`));
      const header = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/)?.[0];
      assert.ok(header);
      const homeLink = new RegExp(`<a href="${prefix || "/"}"[^>]*>${text.nav.homeLink}</a>`, "g");
      assert.equal(header.match(homeLink)?.length, 2, "Desktop and mobile home links");
      for (const link of ["#about", "#experience", "#work", "#skills", "#contact"]) {
        const target = link === "#contact" ? link : (prefix || "/") + link;
        assert.equal(header.split(`href="${target}"`).length - 1, 2, `Desktop and mobile links to ${target}`);
      }
      const experienceLink = new RegExp(
        `<a href="${prefix || "/"}#experience"[^>]*>\\s*${text.nav.experience}\\s*</a>`, "g",
      );
      assert.equal(header.match(experienceLink)?.length, 2, "Localized desktop and mobile experience links");
      assert.ok(html.includes(`hreflang="en" href="${path || "/"}"`));
      assert.ok(html.includes(`hreflang="id" href="/id${path}"`));
      assert.ok(html.includes(text.nav.invitation));
      assert.match(html, /<button\b[^>]*aria-label="AKUR Bot"[^>]*aria-keyshortcuts="\/"/);
      assert.match(html, /<dialog\b[^>]*aria-label="AKUR Bot"/);
      const privacy = html.match(/<dialog\b[^>]*aria-labelledby="akur-bot-privacy-title"[^>]*>[\s\S]*?<\/dialog>/)?.[0];
      assert.ok(privacy, "Privacy dialog is present");
      for (const { title, body } of text.chat.privacy.sections) {
        assert.ok(privacy.includes(`<h3>${title}</h3>`), title);
        assert.ok(privacy.includes(`<p>${body}</p>`), title);
      }
      assert.match(privacy, lang === "id" ? /tanpa menghubungi Google/ : /without contacting Google/);
      assert.match(privacy, lang === "id" ? /penanda ya atau tidak/ : /yes-or-no values/);
      assert.doesNotMatch(html, /\[object Object\]/);

      if (project) {
        assert.ok(html.includes(project.summary[lang]));
        assert.ok(html.includes(project.cover.alt[lang]));
        assert.ok(html.includes(text.projects.technologies));

        for (const link of project.links ?? []) {
          assert.ok(html.includes(link.label[lang]));
        }
      } else if (path === "/projects") {
        assert.ok(html.includes(text.projects.intro));

        for (const { id } of projects) {
          assert.ok(html.includes(`href="${prefix}/projects/${id}"`));
        }
      } else {
        assert.ok(html.includes(`href="${prefix}/projects"`));
        assert.ok(html.includes(text.home.intro));
        assert.ok(html.includes("Skills &amp; Tools"));

        const main = html.match(/<main\b[^>]*>[\s\S]*?<\/main>/)?.[0];
        assert.ok(main);
        const sections = Array.from(main.matchAll(/<section\b[^>]*\bid="([^"]+)"/g), ([, section]) => section)
          .filter((section) => ["about", "experience", "work"].includes(section));
        assert.deepEqual(sections, ["about", "experience", "work"]);

        const timeline = main.match(/<section\b[^>]*\bid="experience"[^>]*>[\s\S]*?<\/section>/)?.[0];
        assert.ok(timeline);
        assert.ok(timeline.includes(text.nav.experience));
        assert.ok(timeline.includes(`href="${profile.contacts.linkedin.value}"`));
        assert.ok(timeline.includes(lang === "id" ? "Des 2025 – Sekarang" : "Dec 2025 – Present"));
        const roles = timeline.match(/<ol\b[^>]*>[\s\S]*?<\/ol>/)?.[0];
        assert.ok(roles, "Experience is an ordered list");
        const entries = roles.split(/<h3\b[^>]*>/).slice(1);
        assert.equal(entries.length, experiences.length);
        experiences.forEach((entry, index) => {
          assert.ok(entries[index].startsWith(entry.role));
          assert.ok(entries[index].includes(entry.organization.name));
          assert.ok(entries[index].includes(entry.summary[lang]));
          assert.ok(roles.includes(formatPeriod(entry, lang)));
          assert.equal(entries[index].includes('class="tools'), Boolean(entry.tools?.length));
        });

        const items = html.match(/<li\b[^>]*>[\s\S]*?<\/li>/g) ?? [];
        for (const group of skillGroups) {
          assert.ok(html.includes(group.name.replaceAll("&", "&amp;")));
          for (const skill of group.skills) {
            const item = items.find((body) => body.includes(`src="/skills/${skill.icon}"`));
            assert.ok(item?.includes(`>${skill.name}</span>`), skill.name);
          }
        }

        const bodyText = html.replace(/<[^>]*>/g, "");

        for (const paragraph of text.home.paragraphs) {
          const parts = paragraph.split("**");

          assert.equal(parts.length % 2, 1, "Highlight markers must be paired");
          assert.ok(bodyText.includes(parts.join("")));

          for (let index = 1; index < parts.length; index += 2) {
            assert.ok(html.includes(`>${parts[index]}</strong>`));
          }
        }
      }
    });
  }
}
