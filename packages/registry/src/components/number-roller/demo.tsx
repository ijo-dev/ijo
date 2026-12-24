"use client";

import { useState } from "react";
import { NumberRoller, type NumberRollerProps } from "./component";

const naira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

/** Bọ̀ Coffee's till for the day. Each sale moves the total, and only the digits it touches. */
export function NumberRollerDemo(props: Omit<NumberRollerProps, "children">) {
  const [total, setTotal] = useState(948300);
  return (
    <div className="flex flex-col items-center gap-5 p-6">
      <p className="text-[14px] text-[var(--text-muted)]">Sold today</p>
      <NumberRoller
        {...props}
        className="text-[44px] leading-[52px] font-semibold tracking-[-0.02em] text-[var(--text)]"
      >
        {naira(total)}
      </NumberRoller>
      <div className="flex gap-2">
        {[7200, 48500].map((sale) => (
          <button
            key={sale}
            type="button"
            onClick={() => setTotal((n) => n + sale)}
            className="h-11 rounded-[10px] bg-[var(--surface-4)] px-4 text-[14px] font-medium text-[var(--text)] hover:bg-[var(--surface-5)]"
          >
            Sell {naira(sale)}
          </button>
        ))}
      </div>
    </div>
  );
}
