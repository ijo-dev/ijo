"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type RateHoldState = "held" | "asking" | "less" | "more";

export type RateHoldProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** Change this every time you have a new rate, even if the rate is the same. */
  quoteId: string | number;
  /** What the other person gets, as a number. */
  gets: number;
  /** How that number is written: `(n) => "₦" + n.toLocaleString()`. */
  format: (amount: number) => string;
  /** The rate in words, e.g. "1 USD is ₦1,512". */
  rate: string;
  /** Seconds this rate is kept for. */
  seconds: number;
  /** Called once when the time is up. Fetch a new rate here. */
  onExpire?: () => void;
  /** Your own words, or another language. */
  say?: (state: RateHoldState, difference: string) => string;
  /** Seconds the amount takes to count to its new value. */
  duration?: number;
  /** GSAP ease for the count. */
  ease?: string;
};

const SAY = (state: RateHoldState, difference: string) =>
  ({
    held: "",
    asking: "Time is up. Getting a new rate.",
    less: `The rate moved. They get ${difference} less.`,
    more: `The rate moved. They get ${difference} more.`,
  })[state];

/**
 * An exchange rate that is kept for a while. A line runs out with the time, and when a
 * new rate comes in the amount counts to its new value and says what changed.
 *
 * Time comes from the clock, not from the animation, so a sleeping tab can't keep an old
 * rate alive. Under `prefers-reduced-motion: reduce` the new amount is simply there.
 */
export function RateHold({
  quoteId,
  gets,
  format,
  rate,
  seconds,
  onExpire,
  say = SAY,
  duration = 0.9,
  ease = "power2.out",
  ...rest
}: RateHoldProps) {
  const scope = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLSpanElement>(null);
  const amount = useRef<HTMLSpanElement>(null);
  const shown = useRef({ value: gets });
  const [quote, setQuote] = useState({ id: quoteId, gets, before: gets });
  const [over, setOver] = useState<string | number | null>(null);
  const [left, setLeft] = useState(seconds);
  const expire = useRef(onExpire);
  const write = useRef(format);

  if (quote.id !== quoteId) setQuote({ id: quoteId, gets, before: quote.gets });

  useEffect(() => {
    expire.current = onExpire;
    write.current = format;
  });

  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    let timer = 0;
    const check = () => {
      window.clearTimeout(timer);
      const ms = Math.max(0, end - Date.now());
      setLeft(Math.ceil(ms / 1000));
      if (line.current) line.current.style.transform = `scaleX(${ms / (seconds * 1000)})`;
      if (ms > 0) {
        timer = window.setTimeout(check, 1000 - ((seconds * 1000 - ms) % 1000) || 1000);
        return;
      }
      document.removeEventListener("visibilitychange", check);
      setOver(quoteId);
      expire.current?.();
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [quoteId, seconds]);

  useGSAP(
    () => {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      gsap.to(shown.current, {
        value: quote.gets,
        duration: calm ? 0 : duration,
        ease,
        overwrite: true,
        onUpdate: () => {
          if (amount.current) amount.current.textContent = write.current(shown.current.value);
        },
      });
    },
    { dependencies: [quote.id, quote.gets], scope },
  );

  const change = quote.gets - quote.before;
  const state: RateHoldState =
    over === quoteId ? "asking" : change < 0 ? "less" : change > 0 ? "more" : "held";

  return (
    <div ref={scope} data-slot="rate-hold" data-state={state} {...rest}>
      <p data-slot="rate-hold-amount" style={{ margin: 0, fontVariantNumeric: "tabular-nums" }}>
        <span ref={amount} aria-hidden="true">
          {format(shown.current.value)}
        </span>
        <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" }}>
          {format(quote.gets)}
        </span>
      </p>
      <span
        aria-hidden="true"
        data-slot="rate-hold-line"
        style={{ position: "relative", display: "block", height: 2, margin: "12px 0" }}
      >
        <span style={{ position: "absolute", inset: 0, background: "currentColor", opacity: 0.2 }} />
        <span
          ref={line}
          data-slot="rate-hold-fill"
          style={{
            position: "absolute",
            inset: 0,
            background: "var(--rate-hold-line, currentColor)",
            transformOrigin: "0 50%",
            // The clock moves it once a second. This joins the steps into one slow pull.
            transition: state === "asking" ? "none" : "transform 1s linear",
          }}
        />
      </span>
      <p data-slot="rate-hold-rate" style={{ display: "flex", justifyContent: "space-between", gap: 12, margin: 0 }}>
        <span>{rate}</span>
        <span role="timer" aria-live="off" style={{ fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
          {Math.floor(left / 60)}:{String(left % 60).padStart(2, "0")}
        </span>
      </p>
      <p data-slot="rate-hold-message" role="status" style={{ margin: "8px 0 0", minHeight: "1lh" }}>
        {say(state, format(Math.abs(change)))}
      </p>
    </div>
  );
}
