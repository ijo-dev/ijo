"use client";

import { AccountCheck, type AccountCheckProps } from "./component";

const PEOPLE = ["Adébáyọ̀ Farms Ltd", "Chiamaka Okonkwo", "Musa Ibrahim", "Ẹniọlá Bákàrè"];

/** Any number finds somebody, except one that ends in 0. Made up names, no real bank. */
const lookup = (number: string) =>
  new Promise<string | null>((resolve) => {
    const end = Number(number.at(-1));
    setTimeout(() => resolve(end ? PEOPLE[end % PEOPLE.length]! : null), 1100);
  });

/** Paying somebody new from Bọ̀ Coffee's account. */
export function AccountCheckDemo(props: Omit<AccountCheckProps, "label" | "onLookup">) {
  return (
    <div className="w-full max-w-[320px] p-4">
      <AccountCheck
        {...props}
        label="Account number"
        onLookup={lookup}
        placeholder="Type any number"
        wrapperClassName="text-[var(--text)] [&_[data-slot=account-check-label]]:text-[14px] [&_[data-slot=account-check-label]]:text-[var(--text-muted)] [&_[data-slot=account-check-says]]:mt-3 [&_[data-slot=account-check-says]]:text-[15px] [&_[data-slot=account-check-says]]:leading-[24px] [&_[data-slot=account-check-says]]:min-h-[48px]! [&_[data-slot=account-check-name]]:font-semibold"
        className="h-14 bg-transparent text-[28px] font-semibold tracking-[0.04em] outline-none placeholder:text-[18px] placeholder:font-normal placeholder:tracking-normal placeholder:text-[var(--text-faint)]"
      />
      <p className="mt-2 text-[13px] text-[var(--text-muted)]">End it with 0 for a number nobody has</p>
    </div>
  );
}
