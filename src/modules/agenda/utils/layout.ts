export type TimedInterval = { id: string; startsAt: number; endsAt: number };

export type IntervalLayout = {
  id: string;
  top: number;
  height: number;
  laneIndex: number;
  laneCount: number;
  leftPct: number;
  widthPct: number;
};

/** Places overlapping appointments side by side while keeping non-overlapping appointments full width. */
export function layoutIntervals<T extends TimedInterval>(
  items: readonly T[],
  { startHour = 8, pxPerMinute = 40 / 30 }: { startHour?: number; pxPerMinute?: number } = {},
): IntervalLayout[] {
  const sorted = [...items].sort(
    (a, b) => a.startsAt - b.startsAt || b.endsAt - a.endsAt || a.id.localeCompare(b.id),
  );
  const output: IntervalLayout[] = [];
  let cluster: Array<{ item: T; laneIndex: number }> = [];
  let laneEnds: number[] = [];
  let clusterEnd = Number.NEGATIVE_INFINITY;

  const flush = () => {
    const laneCount = laneEnds.length;
    for (const { item, laneIndex } of cluster) {
      let leftPct = 0;
      let widthPct = 100;
      if (laneCount === 2) {
        leftPct = laneIndex === 0 ? 0 : 63;
        widthPct = laneIndex === 0 ? 62 : 36;
      } else if (laneCount > 2) {
        widthPct = laneIndex === 0 ? 50 : 50 / (laneCount - 1);
        leftPct = laneIndex === 0 ? 0 : 50 + (laneIndex - 1) * widthPct;
      }
      output.push({
        id: item.id,
        top: (item.startsAt - startHour * 60) * pxPerMinute + 1,
        height: (item.endsAt - item.startsAt) * pxPerMinute - 2,
        laneIndex,
        laneCount,
        leftPct,
        widthPct,
      });
    }
    cluster = [];
    laneEnds = [];
    clusterEnd = Number.NEGATIVE_INFINITY;
  };

  for (const item of sorted) {
    if (cluster.length > 0 && item.startsAt >= clusterEnd) flush();
    const laneIndex = laneEnds.findIndex((end) => end <= item.startsAt);
    const assignedLane = laneIndex < 0 ? laneEnds.length : laneIndex;
    laneEnds[assignedLane] = item.endsAt;
    clusterEnd = Math.max(clusterEnd, item.endsAt);
    cluster.push({ item, laneIndex: assignedLane });
  }
  if (cluster.length > 0) flush();

  return output;
}
