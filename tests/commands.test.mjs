import assert from "node:assert/strict";
import test from "node:test";
import { activeDestination, completions, destinationIds, destinationLink, localReply } from "../src/lib/chat/commands.ts";
import { en } from "../src/lib/i18n/en.ts";
import { id } from "../src/lib/i18n/id.ts";
import { experiences, formatPeriod } from "../src/lib/content/experience.ts";
import { profile, socialLinks } from "../src/lib/content/profile.ts";
import { projects } from "../src/lib/content/projects.ts";

test("lists commands with localized descriptions and completes section names", () => {
  const commands = completions("/", "en");
  assert.deepEqual(commands.map(({ command }) => command), [
    "/help", "/about", "/experience", "/projects", "/skills", "/contact", "/goto", "/clear",
  ]);
  assert.deepEqual(completions("/go", "id"), [
    { command: "/goto", description: id.chat.commands.goto },
  ]);
  assert.deepEqual(completions("/GOTO p", "id"), [
    { command: "/goto projects", description: id.home.work },
  ]);
  assert.deepEqual(completions("what is", "en"), []);
});

test("handles slash commands locally and rejects invalid destinations", () => {
  assert.match(localReply("/help", "en").text, /\/goto/);
  assert.match(localReply("/about", "en").text, /Iqmal Akbar Kurnia/);
  assert.deepEqual(localReply("/clear", "id"), { text: "", clear: true });
  assert.equal(localReply("/goto home", "id").navigate, "/");
  assert.equal(localReply(" /GOTO   PROJECTS ", "en").navigate, "/en#work");
  assert.equal(localReply("/goto about", "id").navigate, "/#about");
  assert.equal(localReply("/goto skills", "id").navigate, "/#skills");
  assert.equal(localReply("/goto contact", "id").navigate, "/#contact");
  assert.equal(localReply("/goto", "id").links.length, 6);
  assert.equal(localReply("/goto https://example.com", "en").text, en.chat.unknown);
  assert.equal(localReply("/goto home now", "en").text, en.chat.unknown);
  assert.equal(localReply("/unknown", "id").text, id.chat.unknown);
});

test("leaves localized examples and other natural-language requests to the AI", () => {
  for (const [lang, copy] of [["en", en], ["id", id]]) {
    for (const example of copy.chat.examples) assert.equal(localReply(example, lang), undefined);
  }

  assert.equal(localReply("How do I contact Iqmal?", "en"), undefined);
  assert.equal(localReply("Apa itu AKUR?", "en"), undefined);
  assert.equal(localReply("Buka kontak", "id"), undefined);
  assert.equal(localReply("Buka proyek Panara", "id"), undefined);
  assert.equal(localReply("Compare ChatLoid's database with Panara's", "en"), undefined);
});

test("provides portfolio details through the local commands", () => {
  assert.equal(localReply("/projects", "id").links[0].href, "/projects/panara");
  assert.match(localReply("/skills", "en").text, /TypeScript/);
  const contact = localReply("/contact", "id");
  for (const { href } of socialLinks) {
    assert.ok(contact.links.some((link) => link.href === href));
  }
  assert.equal(contact.links.some(({ href }) => href.startsWith("tel:")), !!profile.contacts.phone.value.trim());
});

test("lists experience locally and navigates only on the explicit goto command", () => {
  for (const [lang, copy, href] of [["en", en, "/en#experience"], ["id", id, "/#experience"]]) {
    const destination = { label: copy.nav.experience, href };
    assert.deepEqual(completions("/exp", lang), [
      { command: "/experience", description: copy.chat.commands.experience },
    ]);
    assert.deepEqual(completions("/GOTO EX", lang), [
      { command: "/goto experience", description: destination.label },
    ]);
    assert.ok(localReply("/help", lang).text.includes(`/experience — ${copy.chat.commands.experience}`));
    assert.deepEqual(localReply("/goto", lang).links[2], destination);
    assert.deepEqual(destinationLink("experience", lang), destination);
    assert.equal(localReply(" /GOTO   EXPERIENCE ", lang).navigate, href);

    const summary = localReply("/experience", lang);
    assert.equal(summary.navigate, undefined);
    assert.deepEqual(summary.links, [destination]);
    const lines = summary.text.split("\n");
    assert.equal(lines.length, experiences.length);
    experiences.forEach((entry, index) => {
      assert.ok(lines[index].includes(entry.role));
      assert.ok(lines[index].includes(entry.organization.name));
      assert.ok(lines[index].includes(formatPeriod(entry, lang)));
    });
  }
});

test("converts allowlisted destination IDs to localized links and back", () => {
  assert.deepEqual(destinationIds, [
    "home", "about", "experience", "projects", "skills", "contact", "catalog",
    ...projects.map(({ id }) => `project:${id}`),
  ]);
  assert.deepEqual(destinationLink("project:panara", "id"), { label: "Panara", href: "/projects/panara" });
  assert.deepEqual(destinationLink("catalog", "id"), { label: id.projects.all, href: "/projects" });
  assert.deepEqual(destinationLink("projects", "en"), { label: en.home.work, href: "/en#work" });

  for (const lang of ["en", "id"]) {
    for (const destination of destinationIds) {
      const { pathname, hash } = new URL(destinationLink(destination, lang).href, "https://example.com");
      assert.equal(activeDestination(pathname, hash), destination);
    }
  }
});

test("rejects unknown IDs and only exposes recognized active destinations", () => {
  for (const id of ["/projects/panara", "https://example.com", "constructor", "project:unknown", "project:panara?private"]) {
    assert.equal(destinationLink(id, "en"), undefined);
  }
  const invalidPaths = [
    "/unknown",
    "/projects/unknown",
    "/en/projects/panara?private",
    "/en/projects/panara#work",
    "/english/projects/panara",
    "/projects/panara/extra",
    "//projects/panara",
  ];
  for (const path of invalidPaths) {
    assert.equal(activeDestination(path, "#work"), undefined);
  }
  assert.equal(activeDestination("/en", "#private"), undefined);
  assert.equal(activeDestination("/en/projects/panara", "#private"), "project:panara");
});
