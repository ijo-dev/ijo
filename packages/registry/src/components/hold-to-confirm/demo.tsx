"use client";

import { useState } from "react";
import { HoldToConfirm, type HoldToConfirmProps } from "./component";

/** Paying Bọ̀ Coffee's farmer. Money leaving is the moment a hold is worth asking for. */
export function HoldToConfirmDemo(props: Omit<HoldToConfirmProps, "children" | "onConfirm">) {
  const [sent, setSent] = useState(false);
  const [round, setRound] = useState(0);
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-4 p-6">
      <div>
        <p className="text-[14px] leading-[20px] text-[var(--text-muted)]">
          Adébáyọ̀ Farms, 20 kg of green beans
        </p>
        <p className="mt-1 text-[28px] leading-[36px] font-semibold tabular-nums text-[var(--text)]">
          ₦48,500
        </p>
      </div>
      <HoldToConfirm
        key={round}
        {...props}
        doneLabel="Sent"
        fillClassName="bg-black/30"
        onConfirm={() => setSent(true)}
        className="h-[52px] rounded-[14px] bg-[var(--primary)] px-7 text-[15px] font-semibold text-[var(--on-primary)]"
      >
        Hold to send ₦48,500
      </HoldToConfirm>
      <p className="min-h-[20px] text-[13px] text-[var(--text-muted)]">
        {sent ? (
          <button
            type="button"
            className="underline underline-offset-4"
            onClick={() => {
              setSent(false);
              setRound((n) => n + 1);
            }}
          >
            Try it again
          </button>
        ) : (
          "Let go early and nothing is sent"
        )}
      </p>
    </div>
  );
}
