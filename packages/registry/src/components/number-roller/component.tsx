"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type NumberRollerProps = {
  /** The number as people read it: "₦1,250,000", "$48.50", "72%". Must be a plain string. */
  children: string;
  /** Seconds each digit takes to roll to its new value. */
  duration?: number;
  /** Seconds between one digit starting and the next, from the right. */
  stagger?: number;
  /** A GSAP ease name, e.g. "power3.out". */
  ease?: string;
  /** Roll up from zero when it first appears. */
  countIn?: boolean;
  className?: string;
};

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const SOFT_EDGE = "linear-gradient(transparent, #000 12%, #000 88%, transparent)";

/**
 * Rolls each digit of a number to its new value, like the counter on an old fuel pump.
 *
 * Change the text inside and only the digits that changed move. Everything that isn't a
 * digit, a currency sign or a comma, stays put. Under `prefers-reduced-motion: reduce`
 * the new number is simply there.
 */
export function NumberRoller({
  children,
  duration = 0.8,
  stagger = 0.04,
  ease = "power3.out",
  countIn = true,
  className,
}: NumberRollerProps) {
  const scope = useRef<HTMLSpanElement>(null);
  const first = useRef(true);
  // Keyed from the right, so units stay units when the number grows a digit.
  const chars = [...String(children)];

  useGSAP(
    () => {
      const reels = gsap.utils.toArray<HTMLElement>("[data-slot='number-roller-reel']").reverse();
      const still =
        window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        (first.current && !countIn);
      first.current = false;
      reels.forEach((reel, i) => {
        gsap.to(reel, {
          yPercent: -10 * Number(reel.dataset.digit),
          duration: still ? 0 : duration,
          delay: still ? 0 : i * stagger,
          ease,
          overwrite: true,
        });
      });
    },
    { scope, dependencies: [children, duration, stagger, ease, countIn] },
  );

  return (
    <span
      ref={scope}
      data-slot="number-roller"
      className={className}
      style={{ display: "inline-flex", position: "relative", fontVariantNumeric: "tabular-nums" }}
    >
      <span
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clipPath: "inset(50%)",
        }}
      >
        {children}
      </span>
      {chars.map((char, i) => {
        const key = chars.length - i;
        return /\d/.test(char) ? (
          <span
            key={`d${key}`}
            aria-hidden="true"
            style={{
              display: "inline-block",
              height: "1lh",
              overflow: "clip",
              // Digits soften as they pass the edge instead of being cut.
              maskImage: SOFT_EDGE,
              WebkitMaskImage: SOFT_EDGE,
            }}
          >
            <span data-slot="number-roller-reel" data-digit={char} style={{ display: "block" }}>
              {DIGITS.map((digit) => (
                <span key={digit} style={{ display: "block", height: "1lh" }}>
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span
            key={`s${key}`}
            aria-hidden="true"
            // A comma keeps its own width. Only digits need to be equal.
            style={{ whiteSpace: "pre", fontVariantNumeric: "normal" }}
          >
            {char}
          </span>
        );
      })}
    </span>
  );
}
