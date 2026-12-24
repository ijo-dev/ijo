# Hold to Confirm

A button you press and hold. It fills as you hold, and only acts when it is full.

## Dependencies

`gsap`, and `@gsap/react` for the React variant. No GSAP plugins.

## How it behaves

Press with a mouse, a finger, Enter or Space and the button fills from the left at a
steady speed. When it is full, `onConfirm` runs once and the label becomes `doneLabel`.
Let go early and it drains, and nothing happens. Press again and it carries on from
wherever it has drained to.

Use it for something that can't be undone: sending money, deleting an account. Don't
use it for everything, or people stop noticing it.

Under `prefers-reduced-motion: reduce` the button doesn't sink. The fill stays, because
it is the only thing that tells you how long is left.

## Props

| Prop            | Type         | Default  | When you'd use it                                                      |
| --------------- | ------------ | -------- | ---------------------------------------------------------------------- |
| `onConfirm`     | `() => void` | none     | Runs once, when the hold is complete.                                  |
| `doneLabel`     | `string`     | `"Done"` | Say what happened: "Sent", "Deleted".                                  |
| `duration`      | `number`     | `1.2`    | Around 1s stops an accident; past 2s people think it is broken.        |
| `release`       | `number`     | `0.3`    | Keep it shorter than the hold, so letting go feels safe.               |
| `press`         | `number`     | `0.97`   | How far it sinks. `1` keeps it still.                                  |
| `fillClassName` | `string`     | none     | Your own fill, e.g. `"bg-black/30"`. `currentColor` at 15% if not set. |

## Install

```bash
npx shadcn@latest add https://ijo-flame.vercel.app/r/hold-to-confirm.json
```

## Usage

```tsx
import { HoldToConfirm } from "@/components/ijo/hold-to-confirm";

<HoldToConfirm doneLabel="Sent" onConfirm={send}>
  Hold to send ₦48,500
</HoldToConfirm>;
```

## Accessibility and performance

Only `transform` changes. Holding works from the keyboard. A screen reader's click can't
be held, so it asks for a second one. Say "hold" in the label: nobody should have to
guess.

The words sit on top of the fill, so check they still read well on both colours. On a
strong button colour with white text, fill it darker (`bg-black/30`), not lighter.
