import type { Controls } from "../../types";

/** Every key here is a prop on NumberRoller. */
export const controls = {
  duration: {
    kind: "range",
    label: "Duration",
    help: "How long each digit takes to land. Under a second for a balance; people are waiting to read it.",
    min: 0.2,
    max: 2,
    step: 0.05,
    default: 0.8,
    unit: "s",
  },
  stagger: {
    kind: "range",
    label: "Stagger",
    help: "The gap between digits, starting from the right. 0 lands them all together.",
    min: 0,
    max: 0.15,
    step: 0.01,
    default: 0.04,
    unit: "s",
  },
  ease: {
    kind: "select",
    label: "Ease",
    help: "power3 slows down calmly into place. back goes a little too far and settles, which suits a score more than a bank balance.",
    options: [
      { value: "power3.out", label: "power3.out" },
      { value: "expo.out", label: "expo.out" },
      { value: "power2.inOut", label: "power2.inOut" },
      { value: "back.out(1.4)", label: "back.out(1.4)" },
    ],
    default: "power3.out",
  },
  countIn: {
    kind: "switch",
    label: "Count in",
    help: "Roll up from zero when it first appears. Turn it off when the number is the first thing people need.",
    default: true,
  },
} as const satisfies Controls;
