import type { Controls } from "../../types";

/** Every key here is a prop on SlidingTabs. */
export const controls = {
  duration: {
    kind: "range",
    label: "Duration",
    help: "How long the marker takes to arrive. Keep it under 0.5s; the content below has already changed.",
    min: 0.1,
    max: 1,
    step: 0.05,
    default: 0.4,
    unit: "s",
  },
  stretch: {
    kind: "range",
    label: "Stretch",
    help: "How much the marker stretches as it travels. A little makes it feel like one object moving; a lot looks like jelly.",
    min: 0,
    max: 1,
    step: 0.05,
    default: 0.3,
  },
  ease: {
    kind: "select",
    label: "Ease",
    help: "power3 arrives calmly. back goes slightly past and settles.",
    options: [
      { value: "power3.out", label: "power3.out" },
      { value: "expo.out", label: "expo.out" },
      { value: "power2.inOut", label: "power2.inOut" },
      { value: "back.out(1.4)", label: "back.out(1.4)" },
    ],
    default: "power3.out",
  },
} as const satisfies Controls;
