"use client";

import { Children, useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type SlidingTabsProps = {
  /** Two or more SlidingTabsItem. */
  children: React.ReactNode;
  /** What is being chosen, for screen readers. */
  label?: string;
  /** Which one starts chosen, counting from 0. */
  defaultIndex?: number;
  onChange?: (index: number) => void;
  /** Seconds the marker takes to reach the new choice. */
  duration?: number;
  /** A GSAP ease name, e.g. "power3.out". */
  ease?: string;
  /** How much the marker stretches while it travels, from 0 (none) to 1. */
  stretch?: number;
  className?: string;
  /** Classes for the marker that slides: background, radius. */
  markerClassName?: string;
};

/**
 * A row of choices with one marker that slides to whichever you pick.
 *
 * It is a real radio group: Tab reaches it once, the arrow keys move the choice. The
 * marker is measured from the page, so items can be any width and it follows a resize.
 * Under `prefers-reduced-motion: reduce` it is simply under the new choice.
 */
export function SlidingTabs({
  children,
  label = "View",
  defaultIndex = 0,
  onChange,
  duration = 0.4,
  ease = "power3.out",
  stretch = 0.3,
  className,
  markerClassName,
}: SlidingTabsProps) {
  const name = useId();
  const scope = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  const [index, setIndex] = useState(defaultIndex);

  useGSAP(
    () => {
      const place = (instant: boolean) => {
        const item = scope.current?.querySelectorAll<HTMLElement>(
          "[data-slot='sliding-tabs-item']",
        )[index];
        if (!item || !marker.current) return;
        const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const from = Number(gsap.getProperty(marker.current, "x"));
        const travel = Math.abs(item.offsetLeft - from) / Math.max(1, item.offsetWidth);
        gsap.killTweensOf(marker.current);
        gsap.set(marker.current, {
          width: item.offsetWidth,
          height: item.offsetHeight,
          y: item.offsetTop,
        });
        gsap.to(marker.current, { x: item.offsetLeft, duration: still ? 0 : duration, ease });
        if (still) gsap.set(marker.current, { scaleX: 1, scaleY: 1 });
        else {
          const by = Math.min(1, travel) * stretch;
          gsap
            .timeline()
            .to(marker.current, { scaleX: 1 + by, scaleY: 1 - by * 0.4, duration: duration * 0.35 })
            .to(marker.current, { scaleX: 1, scaleY: 1, duration: duration * 0.65, ease });
        }
      };
      place(!placed.current);
      placed.current = true;
      // It always reports once on observe, while the marker is still travelling. Skip that one.
      let first = true;
      const resized = new ResizeObserver(() => {
        if (!first) place(true);
        first = false;
      });
      if (scope.current) resized.observe(scope.current);
      return () => resized.disconnect();
    },
    { scope, dependencies: [index, duration, ease, stretch] },
  );

  return (
    <div
      ref={scope}
      role="radiogroup"
      aria-label={label}
      data-slot="sliding-tabs"
      className={className}
      style={{ position: "relative", display: "inline-flex" }}
    >
      <span
        ref={marker}
        aria-hidden="true"
        data-slot="sliding-tabs-marker"
        className={markerClassName}
        style={{ position: "absolute", left: 0, top: 0 }}
      />
      {Children.map(children, (child, i) => (
        <label
          data-slot="sliding-tabs-item"
          data-active={i === index || undefined}
          style={{ position: "relative", cursor: "pointer" }}
        >
          <input
            type="radio"
            name={name}
            checked={i === index}
            onChange={() => {
              setIndex(i);
              onChange?.(i);
            }}
            style={{
              // Bare rather than invisible, so the browser's own focus ring still shows.
              appearance: "none",
              position: "absolute",
              inset: 0,
              margin: 0,
              borderRadius: 10,
              cursor: "inherit",
            }}
          />
          {child}
        </label>
      ))}
    </div>
  );
}

/** One choice. Give it padding: it is what people press. */
export function SlidingTabsItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span data-slot="sliding-tabs-label" className={className} style={{ display: "block" }}>
      {children}
    </span>
  );
}
