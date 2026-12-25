"use client";

import { useState } from "react";
import { MoneyTrail, type MoneyTrailProps } from "./component";

const STEPS = ["You", "Their bank", "Adébáyọ̀"];

const STATES = [
  { at: 0, status: "moving", message: "Ready to send ₦48,500", next: "Send it" },
  { at: 1, status: "moving", message: "It has left you", next: "Make the bank slow" },
  { at: 1, status: "waiting", message: "The bank is slow today. It can take 10 minutes.", next: "Let it arrive" },
  { at: 2, status: "moving", message: "₦48,500 arrived", next: "See one that fails" },
  { at: 1, status: "failed", message: "It didn't go through. ₦48,500 is back with you.", next: "Start again" },
] as const;

/** Bọ̀ Coffee pays its farmer. All the ways a transfer goes, the bad ones included. */
export function MoneyTrailDemo(props: Omit<MoneyTrailProps, "steps" | "at" | "status" | "message">) {
  const [i, setI] = useState(0);
  const { next, ...state } = STATES[i]!;
  return (
    <div className="flex w-full max-w-[360px] flex-col items-center gap-6 p-4">
      <MoneyTrail
        {...props}
        {...state}
        steps={STEPS}
        className="w-full text-[14px] leading-[20px] text-[var(--text)] [--money-trail-bg:var(--surface-2)] [--money-trail-coin:var(--ember)] [&_[data-slot=money-trail-message]]:min-h-[40px]"
      />
      <button
        type="button"
        onClick={() => setI((n) => (n + 1) % STATES.length)}
        className="h-11 rounded-[8px] bg-[var(--surface-4)] px-5 text-[14px] font-medium text-[var(--text)]"
      >
        {next}
      </button>
    </div>
  );
}
