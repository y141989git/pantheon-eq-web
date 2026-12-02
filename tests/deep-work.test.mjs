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

test("Early reset records 25 minutes",()=>{
  const running=transition(initial(),"start",0,selection);
  const stopped=transition(running,"reset",25*60000);

  assert.equal(stopped.phase,"idle");
  assert.equal(stopped.history.length,1);
  assert.equal(stopped.history[0].status,"interrupted");
  assert.equal(stopped.history[0].elapsedSeconds,1500);
  assert.equal(stopped.history[0].minutes,25);
  assert.equal(stopped.history[0].plannedMinutes,40);
  assert.equal(stopped.history[0].id,selection.id);
});

test("Interrupted focus excludes paused time",()=>{
  const running=transition(initial(),"start",0,selection);
  const paused=transition(running,"pause",10*60000);
  const stopped=transition(paused,"reset",30*60000);

  assert.equal(stopped.history[0].elapsedSeconds,600);
  assert.equal(stopped.history[0].status,"interrupted");
});

test("Immediate reset is recorded only once",()=>{
  const running=transition(initial(),"start",0,selection);
  const stopped=transition(running,"reset",0);

  assert.equal(stopped.history.length,1);
  assert.equal(stopped.history[0].elapsedSeconds,0);
  assert.equal(
    transition(stopped,"reset",1000).history.length,1
  );
});

test("Resetting a break does not create focus history",()=>{
  const running=transition(initial(),"start",0,selection);
  const finished=transition(running,"tick",running.endsAt);
  const rest=transition(finished,"start",running.endsAt,selection);
  const stopped=transition(rest,"reset",running.endsAt+1000);

  assert.deepEqual(stopped.history,finished.history);
});

test("Expired focus is completed instead of interrupted",()=>{
  const running=transition(initial(),"start",0,selection);
  const stopped=transition(running,"reset",running.endsAt+1);

  assert.equal(stopped.history.length,1);
  assert.equal(stopped.history[0].minutes,40);
  assert.notEqual(stopped.history[0].status,"interrupted");
});

const {summarizeHistory,formatFocusTime}=await import(
  pathToFileURL(resolve(root,"js/deep-work-stats.js"))
);

test("Statistics include legacy and interrupted sessions",()=>{
  const now=new Date(2026,11,2,12);
  const at=now.getTime()-60000;

  const stats=summarizeHistory([
    {id:"old",category:"PMP",minutes:40,at},
    {
      id:"new",category:"Работа",minutes:25,
      elapsedSeconds:1500,status:"interrupted",at
    }
  ],"day",now);

  assert.equal(stats.total,2);
  assert.equal(stats.completed,1);
  assert.equal(stats.interrupted,1);
  assert.equal(stats.seconds,3900);
  assert.equal(stats.completion,50);
  assert.equal(formatFocusTime(stats.seconds),"1 ч 5 мин");
});
