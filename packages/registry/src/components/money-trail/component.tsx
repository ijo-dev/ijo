"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type MoneyTrailProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  /** Every place the money passes through, first to last. */
  steps: string[];
  /** Where the money is now, counting from 0. */
  at: number;
  /** "waiting" when it is held up, "failed" when it has come back. */
  status?: "moving" | "waiting" | "failed";
  /** One plain sentence under the line. Read out when it changes. */
  message?: string;
  /** Seconds to travel between two places. */
  duration?: number;
  /** GSAP ease for the journey. */
  ease?: string;
  /** How far the coin rocks while it waits, as a share of the gap. 0 keeps it still. */
  rock?: number;
};

/**
 * Shows where a transfer is. The coin moves from place to place, rocks while it waits,
 * and rolls all the way back to the sender if it fails.
 *
 * Under `prefers-reduced-motion: reduce` the coin is simply where the money is.
 */
export function MoneyTrail({
  steps,
  at,
  status = "moving",
  message,
  duration = 0.7,
  ease = "power2.inOut",
  rock = 0.06,
  className,
  style,
  ...rest
}: MoneyTrailProps) {
  const scope = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const last = steps.length - 1;
  const failed = status === "failed";
  const arrived = !failed && at >= last;

  useGSAP(
    () => {
      const still = first.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      first.current = false;
      const to = failed ? 0 : at / last;
      const coin = scope.current!.querySelector("[data-slot='money-trail-runner']");
      const fill = scope.current!.querySelector("[data-slot='money-trail-fill']");
      const gaps = Math.max(1, Math.abs(to - Number(gsap.getProperty(fill, "scaleX"))) * last);
      const move = { duration: still ? 0 : duration * gaps, ease, overwrite: true };
      gsap.to(fill, { scaleX: to, ...move });
      gsap.to(coin, {
        xPercent: to * 100,
        ...move,
        onComplete: () => {
          if (status !== "waiting" || calm || !rock) return;
          gsap.to(coin, {
            xPercent: (to + rock / last) * 100,
            duration: 1.1,
            ease: "sine.inOut",
            repeat: -1,
            yoyo: true,
          });
        },
      });
    },
    { dependencies: [at, status, last], scope },
  );

  const edge = `${50 / steps.length}%`;

  return (
    <div
      ref={scope}
      data-slot="money-trail"
      data-status={arrived ? "arrived" : status}
      className={className}
      style={{ position: "relative", ...style }}
      {...rest}
    >
      <div
        aria-hidden="true"
        data-slot="money-trail-line"
        style={{ position: "absolute", top: 11, left: edge, right: edge, height: 2 }}
      >
        <span style={{ position: "absolute", inset: 0, background: "currentColor", opacity: 0.2 }} />
        <span
          data-slot="money-trail-fill"
          style={{
            position: "absolute",
            inset: 0,
            background: "currentColor",
            transform: "scaleX(0)",
            transformOrigin: "0 50%",
          }}
        />
        <span data-slot="money-trail-runner" style={{ position: "absolute", inset: 0, zIndex: 2 }}>
          <span
            data-slot="money-trail-coin"
            style={{
              position: "absolute",
              left: -8,
              top: -7,
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: "var(--money-trail-coin, currentColor)",
            }}
          />
        </span>
      </div>
      <ol
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))`,
          margin: 0,
          padding: 0,
          listStyle: "none",
          textAlign: "center",
        }}
      >
        {steps.map((step, i) => {
          const here = i === (failed ? 0 : at);
          const passed = !failed && (i < at || arrived);
          const mark = passed ? "M7.5 12.5l3 3 6-6.5" : failed && i === at ? "M9 9l6 6M15 9l-6 6" : "";
          return (
            <li
              key={`${i}${step}`}
              data-slot="money-trail-step"
              data-passed={passed || undefined}
              data-stopped={(failed && i === at) || undefined}
              aria-current={here && !arrived ? "step" : undefined}
            >
              <svg
                viewBox="0 0 24 24"
                width="24"
                height="24"
                aria-hidden="true"
                style={{ display: "block", margin: "0 auto 8px", position: "relative", zIndex: passed ? 3 : 1 }}
              >
                <circle cx="12" cy="12" r="12" fill="var(--money-trail-bg, Canvas)" />
                <circle
                  cx="12"
                  cy="12"
                  r="10"
                  fill={passed ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="2"
                  opacity={passed || (failed && i === at) ? 1 : 0.35}
                />
                <path
                  d={mark}
                  fill="none"
                  stroke={passed ? "var(--money-trail-bg, Canvas)" : "currentColor"}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {step}
            </li>
          );
        })}
      </ol>
      <p data-slot="money-trail-message" role="status" style={{ margin: "12px 0 0", textAlign: "center" }}>
        {message}
      </p>
    </div>
  );
}
