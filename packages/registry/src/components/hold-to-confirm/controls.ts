import type { Controls } from "../../types";

/** Every key here is a prop on HoldToConfirm. */
export const controls = {
  duration: {
    kind: "range",
    label: "Duration",
    help: "How long the button must be held. Around 1s is enough to stop an accident; past 2s people think it is broken.",
    min: 0.4,
    max: 3,
    step: 0.1,
    default: 1.2,
    unit: "s",
  },
  release: {
    kind: "range",
    label: "Release",
    help: "How fast the fill drains when you let go early. Keep it shorter than the hold, so letting go feels safe and instant.",
    min: 0.1,
    max: 1,
    step: 0.05,
    default: 0.3,
    unit: "s",
  },
  press: {
    kind: "range",
    label: "Press",
    help: "How far the button sinks while held. 1 keeps it still, which suits a dense form.",
    min: 0.9,
    max: 1,
    step: 0.01,
    default: 0.97,
  },
} as const satisfies Controls;
