import assert from "node:assert/strict";
import { test } from "node:test";
import { createCubeRound, createExploration, isExploration } from "../src/lib/chat/exploration.ts";

function useStorage(context, localStorage) {
  const previous = globalThis.window;
  globalThis.window = { localStorage };
  context.after(() => {
    if (previous === undefined) delete globalThis.window;
    else globalThis.window = previous;
  });
}

test("completed interactions survive reloads without storing raw events", (context) => {
  const data = new Map();
  useStorage(context, { getItem: data.get.bind(data), setItem: data.set.bind(data) });
  const desk = createExploration();
  const otherTab = createExploration();

  desk.record("rotate");
  otherTab.record("lampOff");
  assert.equal(desk.snapshot().lamp, true);
  desk.record("lampOn");
  desk.record("monitor");
  desk.record("chrome");
  const snapshot = createExploration().snapshot();

  assert.deepEqual(snapshot, {
    rotate: true, monitor: true, chrome: true, lamp: true, plant: false,
    scramble: false, autoSolve: false, manualSolve: false,
  });
  assert.equal(data.size, 1);
  assert.equal(isExploration(snapshot), true);
  assert.equal(isExploration({ ...snapshot, note: "extra" }), false);
  assert.equal(isExploration({ ...snapshot, plant: 1 }), false);
  assert.deepEqual(otherTab.snapshot(), snapshot);
});

test("invalid or blocked storage keeps a safe in-memory snapshot", (context) => {
  useStorage(context, {
    getItem: () => "{invalid",
    setItem() { throw new Error("Storage unavailable"); },
  });
  const desk = createExploration();

  desk.record("plant");

  assert.equal(desk.snapshot().plant, true);
  assert.equal(createExploration().snapshot().plant, false);
});

test("a manual win requires a live scrambled round and can only finish it once", () => {
  const round = createCubeRound();

  assert.equal(round.finish("manual", true), undefined);
  assert.equal(round.finish("scramble", false), "scramble");
  assert.equal(round.finish("manual", false), undefined);
  assert.equal(round.finish("manual", true), "manualSolve");
  assert.equal(round.finish("manual", true), undefined);
});

for (const method of ["reverse", "kociemba"]) {
  test(method + " closes the scrambled round without a manual win", () => {
    const round = createCubeRound();
    round.finish("scramble", false);

    assert.equal(round.finish(method, true), "autoSolve");
    assert.equal(round.finish("manual", true), undefined);
  });
}
