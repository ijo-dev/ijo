"use client";

import { useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

export type AccountCheckProps = Omit<
  React.ComponentPropsWithoutRef<"input">,
  "value" | "defaultValue" | "onChange" | "size"
> & {
  /** What the field is called. */
  label: string;
  /** Finds the account's owner. Resolve with the name, or null when there isn't one. */
  onLookup: (number: string) => Promise<string | null>;
  /** How many digits an account number has. 10 for Nigerian banks. */
  digits?: number;
  /** What to say when no account has that number. */
  notFoundLabel?: string;
  /** What to say when the lookup itself fails, such as a dropped connection. */
  errorLabel?: string;
  /** Seconds the name takes to come up. */
  duration?: number;
  /** GSAP ease for the name. */
  ease?: string;
  /** Classes for the wrapper around the whole field. */
  wrapperClassName?: string;
};

/**
 * An account number that tells you whose it is. One mark fills for every digit, and when the
 * last one lands the marks close up, the name is looked up and rises out of the line.
 *
 * An answer that arrives after the number has changed is ignored. Under
 * `prefers-reduced-motion: reduce` the marks and the name simply appear.
 */
export function AccountCheck({
  label,
  onLookup,
  digits = 10,
  notFoundLabel = "No account has that number. Check the digits.",
  errorLabel = "We couldn't check that. Try again.",
  duration = 0.5,
  ease = "power3.out",
  wrapperClassName,
  ...rest
}: AccountCheckProps) {
  const scope = useRef<HTMLDivElement>(null);
  const id = useId();
  const asked = useRef("");
  const [value, setValue] = useState("");
  const [state, setState] = useState<"typing" | "checking" | "found" | "missing" | "error">(
    "typing",
  );
  const [name, setName] = useState("");

  const lookup = (number: string) => {
    asked.current = number;
    setState("checking");
    onLookup(number).then(
      (owner) => {
        if (asked.current !== number) return;
        setName(owner ?? "");
        setState(owner ? "found" : "missing");
      },
      () => asked.current === number && setState("error"),
    );
  };

  const type = (text: string) => {
    const next = text.replace(/\D/g, "").slice(0, digits);
    if (next === value) return;
    setValue(next);
    asked.current = "";
    if (next.length === digits) lookup(next);
    else setState("typing");
  };

  useGSAP(
    () => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const marks = gsap.utils.toArray<HTMLElement>("[data-slot='account-check-mark']");
      const full = value.length === digits;
      marks.forEach((mark, i) =>
        gsap.to(mark, {
          scaleX: i < value.length ? (full ? 1.5 : 1) : 0,
          duration: still ? 0 : 0.18,
          ease: "power2.out",
          overwrite: true,
        }),
      );
      if (state === "checking" && !still)
        gsap.fromTo(
          marks,
          { opacity: 1 },
          { opacity: 0.35, duration: 0.4, stagger: { each: 0.06, repeat: -1, yoyo: true } },
        );
      else gsap.to(marks, { opacity: 1, duration: 0.15 });
      if (state === "found" && !still)
        gsap.from("[data-slot='account-check-name']", { yPercent: 110, duration, ease });
    },
    { dependencies: [value, state], scope, revertOnUpdate: false },
  );

  const say = { typing: "", checking: "Checking", found: name, missing: notFoundLabel, error: "" }[
    state
  ];

  return (
    <div ref={scope} data-slot="account-check" data-state={state} className={wrapperClassName}>
      <label htmlFor={id} data-slot="account-check-label">
        {label}
      </label>
      <input
        id={id}
        data-slot="account-check-input"
        inputMode="numeric"
        autoComplete="off"
        aria-describedby={`${id}-says`}
        aria-invalid={state === "missing" || undefined}
        value={value}
        onChange={(event) => type(event.target.value)}
        {...rest}
        style={{ display: "block", width: "100%", fontVariantNumeric: "tabular-nums", ...rest.style }}
      />
      <span
        aria-hidden="true"
        data-slot="account-check-marks"
        style={{ display: "grid", gridAutoFlow: "column", gridAutoColumns: "1fr", gap: 4, overflow: "hidden" }}
      >
        {Array.from({ length: digits }, (_, i) => (
          <span key={i} style={{ position: "relative", height: 2 }}>
            <span style={{ position: "absolute", inset: 0, background: "currentColor", opacity: 0.2 }} />
            <span
              data-slot="account-check-mark"
              style={{ position: "absolute", inset: 0, background: "currentColor", transform: "scaleX(0)" }}
            />
          </span>
        ))}
      </span>
      <div
        id={`${id}-says`}
        role="status"
        data-slot="account-check-says"
        style={{ overflow: "hidden", minHeight: "1.5em" }}
      >
        {state === "error" ? (
          <>
            {errorLabel}{" "}
          </>
        ) : (
          <span
            key={state + name}
            data-slot={state === "found" ? "account-check-name" : undefined}
            style={{ display: "block" }}
          >
            {say}
          </span>
        )}
      </div>
      {state === "error" && (
        <button type="button" data-slot="account-check-retry" onClick={() => lookup(value)}>
          Check again
        </button>
      )}
    </div>
  );
}
