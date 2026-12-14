import assert from "node:assert/strict";
import { test } from "node:test";
import { createComments, createTriggers } from "../src/lib/chat/comments.ts";
import { createExploration } from "../src/lib/chat/exploration.ts";

const cooldown = 45_000;

function storage() {
  const entries = new Map();

  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
  };
}

function createBrowser(context) {
  const previous = globalThis.window;
  const browser = { localStorage: storage(), sessionStorage: storage() };
  globalThis.window = browser;

  context.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });

  let time = 100_000;
  const now = () => time;

  return {
    reload: (random = () => 0) => createComments(now, random),
    newSession() { browser.sessionStorage = storage(); },
    advance(milliseconds) { time += milliseconds; },
  };
}

test("hints follow desk priority and skip completed or previously shown actions", (context) => {
  const browser = createBrowser(context);
  const exploration = createExploration();
  exploration.record("monitor");
  const explored = exploration.snapshot();

  for (const key of ["rotate", "chrome", "lamp", "plant"]) {
    const hint = browser.reload().hint(explored, true);
    browser.newSession();

    assert.deepEqual(hint, { kind: "hint", key });
  }

  assert.equal(browser.reload().hint(explored, true), undefined);
  assert.equal(exploration.snapshot().rotate, false);
});

test("static desk hints skip unavailable controls and the session limit survives reload", (context) => {
  const browser = createBrowser(context);
  const explored = createExploration().snapshot();

  const first = browser.reload().hint(explored, false);
  browser.advance(cooldown);
  const reloaded = browser.reload().hint(explored, false);
  browser.newSession();
  const next = browser.reload().hint(explored, false);
  browser.newSession();
  const exhausted = browser.reload().hint(explored, false);

  assert.deepEqual(first, { kind: "hint", key: "monitor" });
  assert.equal(reloaded, undefined);
  assert.deepEqual(next, { kind: "hint", key: "chrome" });
  assert.equal(exhausted, undefined);
});

for (const [key, chance] of [
  ["lampOff", 0.4],
  ["lampBurst", 0.85],
  ["plantBurst", 0.75],
  ["autoSolve", 0.8],
]) {
  test(`${key} rolls once at its chance cutoff and a miss preserves eligibility`, (context) => {
    const browser = createBrowser(context);
    const draws = [chance, chance - 0.001, 0];
    const comments = browser.reload(() => draws.shift());

    const miss = comments.react(key);
    const drawsAfterMiss = draws.length;
    const hit = comments.react(key);

    assert.equal(miss, undefined);
    assert.equal(drawsAfterMiss, 2);
    assert.equal(hit?.kind, "reaction");
    assert.equal(hit?.key, key);
    assert.equal(draws.length, 0);
  });
}

test("ordinary reactions share a cooldown, appear once per type and stop at two per session", (context) => {
  const browser = createBrowser(context);

  const first = browser.reload().react("lampOff");
  browser.advance(cooldown - 1);
  const reloadedTooSoon = browser.reload().react("plantBurst");
  browser.advance(1);
  const comments = browser.reload();
  const duplicate = comments.react("lampOff");
  const second = comments.react("plantBurst");
  browser.advance(cooldown);
  const capped = browser.reload().react("autoSolve");

  assert.equal(first?.key, "lampOff");
  assert.equal(reloadedTooSoon, undefined);
  assert.equal(duplicate, undefined);
  assert.equal(second?.key, "plantBurst");
  assert.equal(capped, undefined);
});

test("hints and reactions share the same cooldown", (context) => {
  const browser = createBrowser(context);
  const explored = createExploration().snapshot();

  const firstHint = browser.reload().hint(explored, true);
  const earlyReaction = browser.reload().react("lampOff");
  browser.advance(cooldown);
  const reaction = browser.reload().react("lampOff");
  browser.newSession();
  const nextReaction = browser.reload().react("lampOff");
  const earlyHint = browser.reload().hint(explored, true);
  browser.advance(cooldown);
  const nextHint = browser.reload().hint(explored, true);

  assert.deepEqual(firstHint, { kind: "hint", key: "rotate" });
  assert.equal(earlyReaction, undefined);
  assert.equal(reaction?.key, "lampOff");
  assert.equal(nextReaction?.key, "lampOff");
  assert.equal(earlyHint, undefined);
  assert.deepEqual(nextHint, { kind: "hint", key: "monitor" });
});

test("a manual win can bypass the ordinary cap and cooldown once per session", (context) => {
  const browser = createBrowser(context);
  const ordinary = browser.reload();
  ordinary.react("lampOff");
  browser.advance(cooldown);
  ordinary.react("plantBurst");

  const win = browser.reload(() => 0.999).react("manualSolve");
  browser.advance(cooldown);
  const reloaded = browser.reload().react("manualSolve");

  assert.equal(win?.key, "manualSolve");
  assert.equal(reloaded, undefined);
});

test("a manual win restarts the cooldown and leaves ordinary quota available", (context) => {
  const browser = createBrowser(context);
  const comments = browser.reload();
  comments.react("lampOff");
  browser.advance(cooldown - 1);

  const win = comments.react("manualSolve");
  browser.advance(cooldown - 1);
  const tooSoon = comments.react("autoSolve");
  browser.advance(1);
  const settled = comments.react("autoSolve");

  assert.equal(win?.key, "manualSolve");
  assert.equal(tooSoon, undefined);
  assert.equal(settled?.key, "autoSolve");
});

test("a new session can show the same reaction while avoiding its previous variant", (context) => {
  const browser = createBrowser(context);

  const first = browser.reload().react("autoSolve");
  browser.newSession();
  const second = browser.reload().react("autoSolve");

  assert.equal(first?.key, "autoSolve");
  assert.equal(second?.key, "autoSolve");
  assert.equal(typeof first.variant, "string");
  assert.equal(typeof second.variant, "string");
  assert.notEqual(second.variant, first.variant);
});

test("intentional bursts trigger once and expire after four seconds", () => {
  let time = 0;
  const trigger = createTriggers(() => time);

  assert.equal(trigger("lampOff"), "lampOff");
  assert.equal(trigger("lampOn"), undefined);
  assert.equal(trigger("lampOff"), undefined);
  assert.equal(trigger("plant"), undefined);
  assert.equal(trigger("lampOn"), undefined);
  assert.equal(trigger("plant"), undefined);

  time = 4000;
  assert.equal(trigger("lampOff"), "lampBurst");
  assert.equal(trigger("plant"), "plantBurst");
  assert.equal(trigger("lampOn"), undefined);
  assert.equal(trigger("plant"), undefined);

  time = 8001;
  assert.equal(trigger("lampOff"), "lampOff");
  assert.equal(trigger("plant"), undefined);
  assert.equal(trigger("autoSolve"), "autoSolve");
  assert.equal(trigger("manualSolve"), "manualSolve");
});
