"use client";

import { useRef, useState } from "react";
import { RateHold, type RateHoldProps } from "./component";

const PAY = 240;
// What the market does next: down, up, then nothing at all.
const RATES = [1512.4, 1499.4, 1507.15, 1507.15];
const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

type Own = "quoteId" | "gets" | "format" | "rate" | "seconds" | "onExpire" | "say";

/** Bọ̀ Coffee pays a roaster abroad. Wait for the line to run out, or skip ahead. */
export function RateHoldDemo(props: Omit<RateHoldProps, Own>) {
  const [turn, setTurn] = useState(0);
  const [start, setStart] = useState(0);
  const [sent, setSent] = useState(false);
  const [asking, setAsking] = useState(false);
  const wait = useRef(0);
  const at = (n: number) => RATES[n % RATES.length]!;
  // Only the latest change matters. If it went back up, there is nothing to ask twice about.
  const less = turn !== start && at(turn) < at(turn - 1);

  const move = () => {
    window.clearTimeout(wait.current);
    setAsking(false);
    setTurn((n) => n + 1);
  };
  const ask = () => {
    setAsking(true);
    wait.current = window.setTimeout(move, 900);
  };

  if (sent)
    return (
      <div className="mx-auto flex w-full max-w-[320px] flex-col items-center gap-5 p-4 text-center">
        <p className="text-[14px] leading-[20px] text-[var(--text)]">
          Sent. They get {naira(PAY * at(turn))}.
        </p>
        <button
          type="button"
          onClick={() => {
            setStart(turn);
            setSent(false);
          }}
          className="h-11 rounded-[8px] bg-[var(--surface-4)] px-5 text-[14px] font-medium text-[var(--text)]"
        >
          Send another
        </button>
      </div>
    );

  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col gap-4 p-4">
      <p className="text-[14px] leading-[20px] text-[var(--text-muted)]">You send ${PAY}. They get</p>
      <RateHold
        {...props}
        quoteId={turn}
        gets={PAY * at(turn)}
        format={naira}
        rate={`1 USD is ₦${at(turn).toLocaleString("en-NG", { minimumFractionDigits: 2 })}`}
        seconds={20}
        onExpire={ask}
        className="text-[14px] leading-[20px] text-[var(--text)] [--rate-hold-line:var(--ember)] [&_[data-slot=rate-hold-amount]]:text-[36px] [&_[data-slot=rate-hold-amount]]:leading-[44px] [&_[data-slot=rate-hold-amount]]:font-semibold [&_[data-slot=rate-hold-rate]]:text-[var(--text-muted)] max-[379px]:[&_[data-slot=rate-hold-message]]:min-h-[40px]!"
      />
      <div className="grid grid-cols-2 gap-2 max-[379px]:grid-cols-1">
        <button
          type="button"
          disabled={asking}
          onClick={() => {
            window.clearTimeout(wait.current);
            setSent(true);
          }}
          className="h-11 whitespace-nowrap disabled:bg-[var(--surface-4)] disabled:text-[var(--text-muted)] rounded-[8px] bg-[var(--primary)] px-4 text-[14px] font-medium text-white"
        >
          {less ? "Send anyway" : "Send"}
        </button>
        <button
          type="button"
          onClick={move}
          className="h-11 whitespace-nowrap rounded-[8px] bg-[var(--surface-4)] px-4 text-[14px] font-medium text-[var(--text)]"
        >
          Move the rate
        </button>
      </div>
    </div>
  );
}
