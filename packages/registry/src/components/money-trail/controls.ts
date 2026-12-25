import type { Controls } from "../../types";

/** Every key here is a prop on MoneyTrail. */
export const controls = {
  duration: {
    kind: "range",
    label: "Duration",
    help: "Seconds between two places. Longer than the real transfer feels slow; shorter than 0.3s is a jump.",
    min: 0.2,
    max: 1.6,
    step: 0.05,
    default: 0.7,
    unit: "s",
  },
  rock: {
    kind: "range",
    label: "Rock",
    help: "How far the coin moves while it waits, as a share of the gap. Enough to say it is alive. 0 keeps it still.",
    min: 0,
    max: 0.2,
    step: 0.01,
    default: 0.06,
  },
} as const satisfies Controls;
