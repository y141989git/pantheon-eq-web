import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { test } from "node:test";

const root = existsSync("docs/index.html") ? "docs" : ".";
const { transition } = await import(
  pathToFileURL(resolve(root, "js/deep-work-state.js"))
);

const initial = () => ({
  phase: "idle",
  endsAt: 0,
  remaining: 0,
  focusMinutes: 40,
  breakMinutes: 10,
  category: "Китайский",
  history: [],
});
const selection = {
  focusMinutes: 40,
  breakMinutes: 10,
  category: "Работа",
  id: "session-1",
};

test("focus starts with the selected category and fixed duration", () => {
  const prior = initial();
  const next = transition(prior, "start", 60_000, selection);
  assert.equal(next.phase, "focus");
  assert.equal(next.endsAt, 2_460_000);
  assert.equal(next.category, "Работа");
  assert.equal(prior.phase, "idle");
});

test("pause and resume retain the remaining duration", () => {
  const running = transition(initial(), "start", 0, selection);
  const paused = transition(running, "pause", 10_000);
  assert.equal(paused.phase, "paused-focus");
  assert.equal(paused.remaining, 2_390_000);
  const resumed = transition(paused, "start", 100_000, selection);
  assert.equal(resumed.endsAt, 2_490_000);
});

test("completed focus is recorded once with the original deadline", () => {
  const running = transition(initial(), "start", 0, selection);
  const completed = transition(running, "tick", running.endsAt + 1_000);
  assert.equal(completed.phase, "ready-break");
  assert.deepEqual(completed.history, [
    { id: "session-1", category: "Работа", minutes: 40, at: running.endsAt },
  ]);
  assert.equal(
    transition(completed, "tick", running.endsAt + 3_000),
    completed,
  );
});

test("break completion and reset preserve recorded focus history", () => {
  const running = transition(initial(), "start", 0, selection);
  const completed = transition(running, "tick", running.endsAt);
  const breakState = transition(completed, "start", running.endsAt, selection);
  assert.equal(breakState.phase, "break");
  const ready = transition(breakState, "tick", breakState.endsAt);
  assert.equal(ready.phase, "ready-focus");
  const reset = transition(ready, "reset", breakState.endsAt);
  assert.equal(reset.phase, "idle");
  assert.deepEqual(reset.history, completed.history);
});
