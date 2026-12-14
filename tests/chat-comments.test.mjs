import assert from "node:assert/strict";
import { test } from "node:test";
import { createComments, createTriggers } from "../src/lib/chat/comments.ts";
import { createExploration } from "../src/lib/chat/exploration.ts";

const reactionCooldown = 8000;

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

test("only monitor and Chrome can be suggested, once each across reloads and tabs", (context) => {
  const browser = createBrowser(context);
  const desk = createExploration();
  const comments = browser.reload();

  assert.equal(comments.hint(desk.snapshot())?.key, "monitor");
  assert.equal(desk.snapshot().monitor, false);
  assert.equal(comments.react("plant")?.key, "plant");
  assert.equal(browser.reload().hint(desk.snapshot())?.key, "chrome");
  assert.equal(desk.snapshot().chrome, false);
  browser.newSession();
  assert.equal(browser.reload().hint(desk.snapshot()), undefined);
});

test("skip explored features even if their hints have never been shown", (context) => {
  const browser = createBrowser(context);
  const desk = createExploration();
  desk.record("monitor");
  assert.equal(browser.reload().hint(desk.snapshot())?.key, "chrome");
  assert.equal(browser.reload().hint(desk.snapshot()), undefined);
});

test("editor reactions only suggest the Chrome icon until Chrome has been opened", (context) => {
  const browser = createBrowser(context);
  const desk = createExploration();
  const comments = browser.reload(() => 0.4);
  assert.equal(comments.react("monitor", desk.record("monitor"))?.variant, "tab");

  desk.record("chrome");
  for (const expected of ["code", "review", "code"]) {
    browser.advance(reactionCooldown);
    assert.equal(browser.reload(() => 0).react("monitor", desk.record("monitor"))?.variant, expected);
  }
});

test("no hint remains after opening both apps, even with all other actions untouched", (context) => {
  const browser = createBrowser(context);
  const desk = createExploration();
  desk.record("monitor");
  desk.record("chrome");
  assert.equal(browser.reload().hint(createExploration().snapshot()), undefined);
});

test("legacy tab limits and retired hints do not suppress eligible hints", (context) => {
  const browser = createBrowser(context);
  const desk = createExploration();
  desk.record("rotate");
  const last = { monitor: "code", chrome: "turn" };
  window.localStorage.setItem("akur-bot:comments", JSON.stringify({ hints: ["rotate"], last }));
  window.sessionStorage.setItem("akur-bot:session", JSON.stringify({
    hints: 2, hintUntil: 120_000, reactionUntil: 108_000,
  }));

  const comments = browser.reload();
  assert.equal(comments.hint(desk.snapshot())?.key, "monitor");
  assert.equal(comments.react("plant"), undefined);
  assert.deepEqual(JSON.parse(window.sessionStorage.getItem("akur-bot:session")), { reactionUntil: 108_000 });
  assert.deepEqual(JSON.parse(window.localStorage.getItem("akur-bot:comments")), { hints: ["monitor"], last });
  assert.equal(createExploration().snapshot().rotate, true);
  assert.equal(comments.hint(desk.snapshot())?.key, "chrome");
  assert.equal(comments.hint(desk.snapshot()), undefined);
});

test("retiring old hints preserves a previously shown monitor hint", (context) => {
  const browser = createBrowser(context);
  window.localStorage.setItem("akur-bot:comments", JSON.stringify({
    hints: ["lamp", "monitor", "plant"], last: {},
  }));
  const desk = createExploration();
  assert.equal(browser.reload().hint(desk.snapshot())?.key, "chrome");
  assert.equal(browser.reload().hint(desk.snapshot()), undefined);
});

for (const [key, chance] of [
  ["rotate", 0.4], ["monitor", 0.5], ["chrome", 0.4], ["plant", 0.4],
  ["lampOff", 0.7], ["lampOn", 0.5], ["scramble", 0.5],
]) {
  test(`${key} always responds first, then rolls once per eligible attempt`, (context) => {
    const browser = createBrowser(context);
    const first = browser.reload(() => 0.999).react(key);
    assert.equal(first?.key, key);
    browser.advance(reactionCooldown - 1);
    assert.equal(browser.reload().react(key), undefined);
    browser.advance(1);
    const draws = [chance, chance - 0.001, 0];
    const comments = browser.reload(() => draws.shift());
    assert.equal(comments.react(key), undefined);
    assert.equal(draws.length, 2);
    const second = comments.react(key);
    assert.equal(second?.key, key);
    assert.notEqual(second.variant, first.variant);
    assert.equal(draws.length, 0);
    browser.advance(reactionCooldown);
    assert.equal(browser.reload().react(key)?.key, key);
  });
}

test("the same reaction can keep appearing past six turns without growing tab storage", (context) => {
  const browser = createBrowser(context);
  let last;
  for (let i = 0; i < 20; i++) {
    const next = browser.reload().react("plant");
    assert.equal(next?.key, "plant");
    assert.notEqual(next.variant, last);
    last = next.variant;
    browser.advance(reactionCooldown);
  }
  const session = JSON.parse(window.sessionStorage.getItem("akur-bot:session"));
  assert.equal("reactions" in session, false);
});

test("bursts and automatic solves respect the eight-second cooldown on every round", (context) => {
  const browser = createBrowser(context);
  const comments = browser.reload(() => 0.999);
  assert.equal(comments.react("rotate")?.key, "rotate");
  for (let round = 0; round < 3; round++) {
    for (const key of ["rotateBurst", "plantBurst", "lampBurst", "scrambleBurst", "autoSolve"]) {
      browser.advance(reactionCooldown - 1);
      assert.equal(comments.react(key), undefined);
      browser.advance(1);
      assert.equal(comments.react(key)?.key, key);
    }
  }
  browser.advance(reactionCooldown);
  assert.equal(browser.reload().react("lampOff")?.key, "lampOff");
});

test("each manual win overrides the cooldown and restarts it for all other reactions", (context) => {
  const browser = createBrowser(context);
  const comments = browser.reload(() => 0.999);
  assert.equal(comments.react("scramble")?.key, "scramble");
  for (let round = 0; round < 3; round++) {
    browser.advance(1000);
    assert.equal(comments.react("manualSolve")?.key, "manualSolve");
    browser.advance(reactionCooldown - 1);
    assert.equal(browser.reload().react("plant"), undefined);
    assert.equal(comments.react("lampBurst"), undefined);
    assert.equal(comments.react("autoSolve"), undefined);
    browser.advance(1);
    assert.equal(comments.react("autoSolve")?.key, "autoSolve");
  }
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

for (const action of ["plant", "rotate", "scramble"]) {
  test(`${action} reacts once to a single action and once to a sustained burst`, () => {
    let time = 0;
    const trigger = createTriggers(() => time);
    assert.equal(trigger(action), action);
    time = 2000;
    assert.equal(trigger(action), undefined);
    time = 4000;
    assert.equal(trigger(action), action + "Burst");
    time = 5000;
    assert.equal(trigger(action), undefined);
    time = 9001;
    assert.equal(trigger(action), action);
  });
}

test("lamp burst counts both switch directions independently of other actions", () => {
  let time = 0;
  const trigger = createTriggers(() => time);
  assert.equal(trigger("lampOff"), "lampOff");
  assert.equal(trigger("lampOn"), "lampOn");
  assert.equal(trigger("lampOff"), "lampOff");
  assert.equal(trigger("plant"), "plant");
  assert.equal(trigger("lampOn"), "lampOn");
  time = 4000;
  assert.equal(trigger("lampOff"), "lampBurst");
  assert.equal(trigger("lampOn"), undefined);
  time = 8001;
  assert.equal(trigger("lampOn"), "lampOn");
  for (const action of ["monitor", "chrome", "autoSolve", "manualSolve"]) {
    assert.equal(trigger(action), action);
  }
});
