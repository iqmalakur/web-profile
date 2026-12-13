import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

import { projects } from "../src/lib/content/projects.ts";
import { skillGroups } from "../src/lib/content/skills.ts";
import { en } from "../src/lib/i18n/en.ts";
import { id } from "../src/lib/i18n/id.ts";

const pages = ["", "/projects", ...projects.map((project) => `/projects/${project.id}`)];

for (const [lang, text] of Object.entries({ en, id })) {
  const prefix = lang === "id" ? "/id" : "";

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
      for (const link of ["#about", "#work", "#skills", "#contact"]) {
        const target = link === "#contact" ? link : (prefix || "/") + link;
        assert.equal(header.split(`href="${target}"`).length - 1, 2, `Desktop and mobile links to ${target}`);
      }
      assert.ok(html.includes(`hreflang="en" href="${path || "/"}"`));
      assert.ok(html.includes(`hreflang="id" href="/id${path}"`));
      assert.ok(html.includes(text.nav.invitation));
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
