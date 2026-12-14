import assert from "node:assert/strict";
import { test } from "node:test";
import { profile, publicContacts } from "../src/lib/content/profile.ts";
import { contactContext, createIdentity, maskIdentity, restoreIdentity } from "../src/lib/chat/identity.ts";

const { email, domain, contact, phone, github, linkedin, instagram } = profile.contacts;

test("new channels drive prompt fields, masking and substitution from a single definition", () => {
  const identity = createIdentity(publicContacts({
    mastodon: { type: "social", label: "Mastodon", value: "https://example.social/@mira" },
    work_email: { type: "email", context: "workEmail", value: "team@example.com" },
    whatsapp: { type: "phone", value: "+62 812 1234 5678" },
    booking: { type: "url", context: "calendar", value: "https://calendar.example.org/book" },
    office: { type: "text", value: "Design Studio" },
    empty: { type: "text", value: "   " },
  }));
  assert.deepEqual(identity.contactContext, {
    mastodonProfile: "{mastodon}", workEmail: "{work_email}", whatsapp: "{whatsapp}",
    calendar: "{booking}", office: "{office}",
  });
  const raw = "https://example.social/@mira team@example.com +62 812 1234 5678 https://calendar.example.org/book Design Studio";
  const masked = identity.maskIdentity(raw);
  assert.equal(masked, "{mastodon} {work_email} {whatsapp} {booking} {office}");
  assert.equal(identity.maskIdentity("@mira and @visitor"), "{mastodon} and {visitor_handle}");
  assert.equal(identity.restoreIdentity(masked, "id"), raw);
  assert.equal(identity.restoreIdentity("{empty}", "en"), "not publicly available");
});

test("rejects contacts that could replace identity or visitor tokens or overwrite a context field", () => {
  for (const key of ["visitor_email", "name", "nickname", "brand", "invalid key"]) {
    assert.throws(() => createIdentity(publicContacts({ [key]: { type: "text", value: "Example" } })));
  }
  assert.throws(() => createIdentity(publicContacts({
    first: { type: "text", value: "First" },
    second: { type: "text", value: "Second", context: "first" },
  })));
});

test("masks public organization names and aliases and restores their published names", () => {
  const names = [
    "Senja Solutions", "PT Nuansa Cerah Informasi", "PT Len Industri (Persero)", "Universitas Jenderal Achmad Yani",
  ];
  const masked = "{company_1} | {company_2} | {company_3} | {institution_1}";
  assert.equal(maskIdentity(names.join(" | ")), masked);
  assert.equal(maskIdentity("sEnJa | pT  nUaNsA\tCerah Informasi | LEN Industri | uNjAnI"), masked);
  assert.equal(maskIdentity("NCI joined Unjani"), "{company_2} joined {institution_1}");
  assert.equal(maskIdentity(masked), masked);
  assert.equal(restoreIdentity(masked, "en"), names.join(" | "));
  assert.equal(restoreIdentity(masked, "id"), names.join(" | "));
});

const studio = { key: "company_9", name: "Example Studio", aliases: ["Example Design"] };
const institute = { key: "institution_9", name: "Example Institute" };
const firstEmployer = { key: "company_8", name: "Another Studio" };
const channels = publicContacts({
  email: { type: "email", value: "team@example.org" },
  office: { type: "text", value: "Public Office" },
});

test("keeps organization tokens stable across reordering, insertion, and repeated roles", () => {
  for (const organizations of [
    [studio, institute],
    [institute, studio],
    [firstEmployer, studio, institute, { ...studio, aliases: [...studio.aliases] }],
  ]) {
    const identity = createIdentity(channels, organizations);
    assert.equal(
      identity.maskIdentity("Example Studio, Example Design, Example Institute"),
      "{company_9}, {company_9}, {institution_9}",
    );
    assert.equal(identity.restoreIdentity("{company_9} / {institution_9}", "en"), "Example Studio / Example Institute");
    assert.deepEqual(identity.contactContext, createIdentity(channels).contactContext);
  }
  assert.deepEqual(contactContext, createIdentity(publicContacts(profile.contacts)).contactContext);
});

test("rejects organization keys and normalized aliases that conflict with existing identity entries", () => {
  assert.throws(() => createIdentity(channels, [studio, { ...studio, name: "Different Studio" }]));
  assert.throws(() => createIdentity(channels, [studio, { ...institute, aliases: ["eXaMpLe   DESIGN"] }]));
  assert.throws(() => createIdentity(channels, [{ ...studio, aliases: ["public  office"] }]));
  assert.throws(() => createIdentity(channels, [{ ...studio, aliases: [profile.nickname] }]));

  const conflictingChannel = publicContacts({
    company_9: { type: "text", value: "Another contact" },
  });
  assert.throws(() => createIdentity(conflictingChannel, [studio]));
});

test("masks full and partial names, the brand, and profile contact details", () => {
  const source = [
    profile.name, "iqmal", profile.lastName, profile.brand, `mailto:${email.value}`,
    github.value, linkedin.value, instagram.value,
    "@iqmalakur", "@iqmal.akur", "https://panara.akur.dev/score?a=1",
    "https://github.com/iqmalakur/chatloid-web", "Akbar, Kurnia",
  ].join(", ");
  const masked = maskIdentity(source);
  assert.equal(
    masked,
    "{name}, {nickname}, {last_name}, {brand}, {email}, {github}, {linkedin}, {instagram}, {github}, {instagram}, {domain}, {github}, {name}, {name}",
  );
  assert.equal(maskIdentity(masked), masked);
  assert.equal("phone" in contactContext, Boolean(phone.value.trim()));
  assert.equal("contactNote" in contactContext, Boolean(contact.value.trim()));
  assert.equal(contactContext.instagramProfile, "{instagram}");
  assert.equal(contactContext.linkedinProfile, "{linkedin}");
});

test("keeps the nickname distinct from the full name and the source of the brand", () => {
  const masked = maskIdentity("Iqmal, Iqmal Akbar Kurnia, Akbar Kurnia, AKUR");
  assert.equal(masked, "{nickname}, {name}, {last_name}, {brand}");
  assert.equal(restoreIdentity(masked, "id"), "Iqmal, Iqmal Akbar Kurnia, Akbar Kurnia, AKUR");
  assert.equal(maskIdentity("IQMAL’s work"), "{nickname}’s work");
});

test("distinguishes the joined nickname and brand from the GitHub handle", () => {
  const question = "Siapa iqmalakur? IqmalAKUR, IQMAL AKUR, @iqmalakur, @IQMALAKUR";

  const masked = maskIdentity(question);

  assert.equal(
    masked,
    "Siapa {nickname} {brand}? {nickname} {brand}, {nickname} {brand}, {github}, {github}",
  );
  assert.equal(maskIdentity(masked), masked);
  assert.equal(restoreIdentity(maskIdentity("iqmalakur"), "id"), "Iqmal AKUR");
});

test("restores public details and localizes unavailable placeholders", () => {
  assert.equal(
    restoreIdentity("{name} | {last_name} | {brand} | {email} | {github} | {linkedin} | {instagram}", "en"),
    [profile.name, profile.lastName, profile.brand, email.value, github.value, linkedin.value, instagram.value].join(" | "),
  );
  assert.equal(restoreIdentity("{contact}", "en"), contact.value.trim() || "not publicly available");
  assert.equal(restoreIdentity("{phone}", "id"), phone.value.trim() || "tidak tersedia untuk umum");
  assert.equal(restoreIdentity("{domain}", "id"), domain.value);
  assert.equal(
    restoreIdentity("{visitor_email} {visitor_phone} {visitor_secret} {visitor_url} {visitor_handle}", "en"),
    Array(5).fill("not publicly available").join(" "),
  );
  assert.equal(
    restoreIdentity("{__proto__} {constructor} {toString}", "id"),
    "tidak tersedia untuk umum tidak tersedia untuk umum tidak tersedia untuk umum",
  );
});

test("redacts multiple visitor values while keeping the rest of the question", () => {
  const source = "Email saya nama@example.com, nomor saya +62 (812) 3456-7890. " +
    "Bagaimana cara menghubungi Iqmal? Contact me at mailto:me+work@example.net or tel:+12025550123.";
  const masked = maskIdentity(source);
  assert.equal(masked, "Email saya {visitor_email}, nomor saya {visitor_phone}. " +
    "Bagaimana cara menghubungi {nickname}? Contact me at {visitor_email} or {visitor_phone}.");
  assert.equal(maskIdentity(masked), masked);
});

test("redacts credentials, URLs, and handles with profile aliases inside visitor values", () => {
  assert.equal(
    maskIdentity("Email iqmalakur@example.com or akur@example.org. Find @visitor, @iqmal, @iqmalakur.test, " +
      "https://github.com/iqmalakur.other, example.org/iqmalakur, and https://akur.dev.example.org/. " +
      "Use sk-test00000000000000000000, api_key=iqmalakur, or Bearer abcdefghijk123."),
    "Email {visitor_email} or {visitor_email}. Find {visitor_handle}, {visitor_handle}, {visitor_handle}, " +
      "{visitor_url}, {visitor_url}, and {visitor_url}. Use {visitor_secret}, {visitor_secret}, or {visitor_secret}.",
  );
});

test("keeps project and technology names, dates, and masked placeholders intact", () => {
  const source = "AkurBlog, Node.js, Socket.IO, API design, 2 projects in 2026, and 2026-12-14. " +
    "{name}, {last_name}, {brand}, {email}, {visitor_email}, {visitor_secret}.";
  assert.equal(maskIdentity(source), source);
  assert.equal(maskIdentity("Visit https://socket.io/ for Socket.IO docs."), "Visit {visitor_url} for Socket.IO docs.");
});
