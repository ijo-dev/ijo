# Number Roller

Rolls each digit of a number to its new value, like the counter on an old fuel pump.

## Dependencies

`gsap`, and `@gsap/react` for the React variant. No GSAP plugins.

## How it behaves

Every digit is a reel of 0 to 9 behind a window one line tall. Change the text and each
reel rolls to its new digit, starting from the right. Digits that didn't change don't
move. Currency signs, commas and percent signs stay where they are.

Reels are counted from the right, so when ₦950,000 grows to ₦1,250,000 the units are
still the units.

Under `prefers-reduced-motion: reduce` the new number is simply there.

## Props

| Prop       | Type      | Default        | When you'd use it                                            |
| ---------- | --------- | -------------- | ------------------------------------------------------------ |
| `children` | `string`  | required       | The number as people read it: `"₦1,250,000"`, `"72%"`.       |
| `duration` | `number`  | `0.8`          | Under a second for a balance; people are waiting to read it. |
| `stagger`  | `number`  | `0.04`         | The gap between digits. `0` lands them together.             |
| `ease`     | `string`  | `"power3.out"` | `back.out(1.4)` suits a score more than a bank balance.      |
| `countIn`  | `boolean` | `true`         | Turn it off when the number is the first thing people need.  |

## Install

```bash
npx shadcn@latest add https://ijo-flame.vercel.app/r/number-roller.json
```

## Usage

```tsx
import { NumberRoller } from "@/components/ijo/number-roller";

<NumberRoller>{`₦${balance.toLocaleString("en-NG")}`}</NumberRoller>;
```

## Accessibility and performance

Only `transform` changes. A visually hidden copy carries the real number, so a screen
reader hears it once and never the reels. Give the element a `line-height`: the window is
exactly one line tall.
