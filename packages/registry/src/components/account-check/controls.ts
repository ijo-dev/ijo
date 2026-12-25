import type { Controls } from "../../types";

/** Every key here is a prop on AccountCheck. */
export const controls = {
  digits: {
    kind: "range",
    label: "Digits",
    help: "How long an account number is. 10 for Nigerian banks; check the banks you support elsewhere.",
    min: 6,
    max: 14,
    step: 1,
    default: 10,
  },
  duration: {
    kind: "range",
    label: "Duration",
    help: "Seconds the name takes to come up. People are waiting to read it, so keep it under 0.6s.",
    min: 0.1,
    max: 1.2,
    step: 0.05,
    default: 0.5,
    unit: "s",
  },
} as const satisfies Controls;
