"use client";

import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type HoldToConfirmProps = Omit<React.ComponentPropsWithoutRef<"button">, "onClick"> & {
  /** Runs once, when the hold is complete. */
  onConfirm?: () => void;
  /** What the button says once it is confirmed. */
  doneLabel?: string;
  /** Seconds the button must be held. */
  duration?: number;
  /** Seconds the fill takes to drain if you let go early. */
  release?: number;
  /** How far the button sinks while held. 1 keeps it still. */
  press?: number;
  /** Classes for the fill. It is currentColor at 15% unless you say otherwise. */
  fillClassName?: string;
};

/**
 * A button you press and hold. It fills as you hold, and only acts when it is full.
 *
 * Let go early and nothing happens. Works with a mouse, a finger, Enter and Space. A
 * screen reader's click can't be held, so it asks for a second one instead. Under
 * `prefers-reduced-motion: reduce` the button doesn't sink; the fill stays, because it
 * is the only thing telling you how long is left.
 */
export function HoldToConfirm({
  children,
  onConfirm,
  doneLabel = "Done",
  duration = 1.2,
  release = 0.3,
  press = 0.97,
  className,
  fillClassName,
  style,
  ...rest
}: HoldToConfirmProps) {
  const scope = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);
  const [asked, setAsked] = useState(false);

  const { contextSafe } = useGSAP({ scope });

  const sink = contextSafe((scale: number) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(scope.current, { scale, duration: 0.2, ease: "power2.out", overwrite: "auto" });
  });

  const finish = () => {
    setDone(true);
    sink(1);
    onConfirm?.();
  };

  const start = contextSafe(() => {
    if (done || !fill.current) return;
    sink(press);
    // Carry on from wherever the fill has drained to, at the same speed.
    const left = 1 - Number(gsap.getProperty(fill.current, "scaleX"));
    gsap.to(fill.current, {
      scaleX: 1,
      duration: duration * left,
      ease: "none",
      overwrite: true,
      onComplete: finish,
    });
  });

  const stop = contextSafe(() => {
    if (done) return;
    sink(1);
    gsap.to(fill.current, { scaleX: 0, duration: release, ease: "power2.out", overwrite: true });
  });

  const isKey = (event: React.KeyboardEvent) => event.key === "Enter" || event.key === " ";

  return (
    <button
      ref={scope}
      type="button"
      data-slot="hold-to-confirm"
      data-done={done || undefined}
      aria-disabled={done || undefined}
      className={className}
      style={{
        position: "relative",
        overflow: "hidden",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        ...style,
      }}
      onPointerDown={(event) => event.button === 0 && start()}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(event) => event.preventDefault()}
      onKeyDown={(event) => {
        if (!isKey(event)) return;
        event.preventDefault();
        if (!event.repeat) start();
      }}
      onKeyUp={(event) => {
        if (!isKey(event)) return;
        event.preventDefault();
        stop();
      }}
      onBlur={stop}
      onClick={(event) => {
        // detail is 0 only for a click nobody could hold, such as a screen reader's.
        if (event.detail !== 0 || done) return;
        if (asked) finish();
        else setAsked(true);
      }}
      {...rest}
    >
      <span
        ref={fill}
        aria-hidden="true"
        data-slot="hold-to-confirm-fill"
        className={fillClassName}
        style={{
          position: "absolute",
          inset: 0,
          transform: "scaleX(0)",
          transformOrigin: "0 50%",
          ...(fillClassName ? {} : { background: "currentColor", opacity: 0.15 }),
        }}
      />
      <span style={{ position: "relative" }} aria-live="polite">
        {done ? doneLabel : asked ? "Press again to confirm" : children}
      </span>
    </button>
  );
}
