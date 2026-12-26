import type { Controls } from "../../types";

/** Every key here is a prop on RateHold. */
export const controls = {
  duration: {
    kind: "range",
    label: "Duration",
    help: "Seconds the amount takes to count to its new value. Long enough to notice, short enough to read.",
    min: 0,
    max: 2,
    step: 0.05,
    default: 0.9,
    unit: "s",
  },
  ease: {
    kind: "select",
    label: "Ease",
    help: "How the count slows down. Slowing at the end lets people read the last digits.",
    options: [
      { value: "power2.out", label: "power2.out" },
      { value: "power3.out", label: "power3.out" },
      { value: "none", label: "none" },
    ],
    default: "power2.out",
  },
} as const satisfies Controls;
