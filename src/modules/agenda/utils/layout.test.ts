import { describe, expect, it } from "vitest";
import { layoutIntervals } from "./layout";

const at = (hours: number, minutes = 0) => hours * 60 + minutes;

describe("layoutIntervals", () => {
  it("mantém compromissos em sequência na largura total", () => {
    const sequence = layoutIntervals([
      { id: "first", startsAt: at(9), endsAt: at(9, 30) },
      { id: "next", startsAt: at(9, 30), endsAt: at(10) },
    ]);
    expect(sequence.map(({ laneCount }) => laneCount)).toEqual([1, 1]);
    expect(sequence.map(({ widthPct }) => widthPct)).toEqual([100, 100]);
  });

  it("divide em duas faixas (62% / 36%) quando há sobreposição", () => {
    const overlap = layoutIntervals([
      { id: "long", startsAt: at(9), endsAt: at(10) },
      { id: "short", startsAt: at(9, 30), endsAt: at(10) },
    ]);
    expect(overlap.map(({ laneIndex, laneCount, leftPct, widthPct }) => ({ laneIndex, laneCount, leftPct, widthPct }))).toEqual([
      { laneIndex: 0, laneCount: 2, leftPct: 0, widthPct: 62 },
      { laneIndex: 1, laneCount: 2, leftPct: 63, widthPct: 36 },
    ]);
  });

  it("encadeia faixas e calcula topo/altura em pixels", () => {
    const cascade = layoutIntervals([
      { id: "ines", startsAt: at(11), endsAt: at(13) },
      { id: "paulo", startsAt: at(11, 30), endsAt: at(12) },
      { id: "helena", startsAt: at(12), endsAt: at(12, 30) },
    ]);
    expect(cascade.map(({ laneIndex, laneCount }) => ({ laneIndex, laneCount }))).toEqual([
      { laneIndex: 0, laneCount: 2 },
      { laneIndex: 1, laneCount: 2 },
      { laneIndex: 1, laneCount: 2 },
    ]);
    expect(cascade[0].height).toBe(158);
    expect(cascade[0].top).toBe(241);
  });

  it("usa três faixas (50% / 25% / 25%) para três sobreposições", () => {
    const triple = layoutIntervals([
      { id: "one", startsAt: at(10), endsAt: at(11) },
      { id: "two", startsAt: at(10, 10), endsAt: at(10, 50) },
      { id: "three", startsAt: at(10, 20), endsAt: at(10, 40) },
    ]);
    expect(triple.map(({ laneCount }) => laneCount)).toEqual([3, 3, 3]);
    expect(triple.map(({ widthPct }) => widthPct)).toEqual([50, 25, 25]);
  });

  it.each([
    [30, 38],
    [60, 78],
    [90, 118],
    [120, 158],
  ])("duração de %i min resulta em altura de %i px", (duration, expected) => {
    const [layout] = layoutIntervals([{ id: String(duration), startsAt: at(8), endsAt: at(8) + duration }]);
    expect(layout.height).toBe(expected);
  });
});
