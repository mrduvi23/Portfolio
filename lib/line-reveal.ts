/** Gap before line 1, line 2, then every later line. */
const LINE_GAPS_MS = [75, 60, 45] as const;

/** Delay before the line at `index` starts, using a decreasing stagger. */
export function lineRevealDelayMs(index: number) {
  let delay = 0;
  for (let step = 1; step <= index; step += 1) {
    delay += LINE_GAPS_MS[Math.min(step, LINE_GAPS_MS.length) - 1] ?? 45;
  }
  return delay;
}
