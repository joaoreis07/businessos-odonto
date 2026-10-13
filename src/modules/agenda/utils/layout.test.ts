import assert from "node:assert/strict";
import { layoutIntervals } from "./layout";

const sequence = layoutIntervals([
  { id: "first", startsAt: 9 * 60, endsAt: 9 * 60 + 30 },
  { id: "next", startsAt: 9 * 60 + 30, endsAt: 10 * 60 },
]);
assert.deepEqual(sequence.map(({ laneCount }) => laneCount), [1, 1]);
assert.deepEqual(sequence.map(({ widthPct }) => widthPct), [100, 100]);

const overlap = layoutIntervals([
  { id: "long", startsAt: 9 * 60, endsAt: 10 * 60 },
  { id: "short", startsAt: 9 * 60 + 30, endsAt: 10 * 60 },
]);
assert.deepEqual(overlap.map(({ laneIndex, laneCount, leftPct, widthPct }) => ({ laneIndex, laneCount, leftPct, widthPct })), [
  { laneIndex: 0, laneCount: 2, leftPct: 0, widthPct: 62 },
  { laneIndex: 1, laneCount: 2, leftPct: 63, widthPct: 36 },
]);

const cascade = layoutIntervals([
  { id: "ines", startsAt: 11 * 60, endsAt: 13 * 60 },
  { id: "paulo", startsAt: 11 * 60 + 30, endsAt: 12 * 60 },
  { id: "helena", startsAt: 12 * 60, endsAt: 12 * 60 + 30 },
]);
assert.deepEqual(cascade.map(({ laneIndex, laneCount }) => ({ laneIndex, laneCount })), [
  { laneIndex: 0, laneCount: 2 },
  { laneIndex: 1, laneCount: 2 },
  { laneIndex: 1, laneCount: 2 },
]);
assert.equal(cascade[0].height, 158);
assert.equal(cascade[0].top, 241);

const triple = layoutIntervals([
  { id: "one", startsAt: 10 * 60, endsAt: 11 * 60 },
  { id: "two", startsAt: 10 * 60 + 10, endsAt: 10 * 60 + 50 },
  { id: "three", startsAt: 10 * 60 + 20, endsAt: 10 * 60 + 40 },
]);
assert.deepEqual(triple.map(({ laneCount }) => laneCount), [3, 3, 3]);
assert.deepEqual(triple.map(({ widthPct }) => widthPct), [50, 25, 25]);

for (const [duration, expected] of [[30, 38], [60, 78], [90, 118], [120, 158]]) {
  const [layout] = layoutIntervals([{ id: String(duration), startsAt: 8 * 60, endsAt: 8 * 60 + duration }]);
  assert.equal(layout.height, expected);
}

process.stdout.write("Agenda layout unit checks passed.\n");
