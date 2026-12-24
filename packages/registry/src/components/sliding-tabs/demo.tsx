"use client";

import { useState } from "react";
import { SlidingTabs, SlidingTabsItem, type SlidingTabsProps } from "./component";

const SALES = [
  ["Today", "₦948,300", "131 cups, 12 bags"],
  ["This week", "₦5,204,000", "742 cups, 80 bags"],
  ["This year", "₦212,650,000", "31,900 cups, 4,120 bags"],
] as const;

/** Bọ̀ Coffee's sales screen. The three labels are different widths on purpose. */
export function SlidingTabsDemo(props: Omit<SlidingTabsProps, "children" | "onChange">) {
  const [index, setIndex] = useState(0);
  const [, amount, detail] = SALES[index]!;
  return (
    <div className="flex flex-col items-center gap-6 p-6">
      <SlidingTabs
        {...props}
        label="Show sales for"
        onChange={setIndex}
        className="rounded-[14px] bg-[var(--surface-4)] p-1"
        markerClassName="rounded-[10px] bg-[var(--primary)]"
      >
        {SALES.map(([name]) => (
          <SlidingTabsItem
            key={name}
            className="px-4 py-3 text-[14px] leading-[20px] font-medium whitespace-nowrap text-[var(--on-primary)]"
          >
            {name}
          </SlidingTabsItem>
        ))}
      </SlidingTabs>
      <div className="text-center" aria-live="polite">
        <p className="text-[32px] leading-[40px] font-semibold tracking-[-0.02em] tabular-nums text-[var(--text)]">
          {amount}
        </p>
        <p className="mt-1 text-[14px] text-[var(--text-muted)]">{detail}</p>
      </div>
    </div>
  );
}
