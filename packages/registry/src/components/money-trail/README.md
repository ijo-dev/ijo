# Money Trail

Shows where a transfer is: on its way, held up, arrived, or rolled back to you.

## Dependencies

`gsap`, and `@gsap/react` for the React variant. No GSAP plugins.

## How it behaves

"Pending" tells people nothing. This shows where the money is. Change `at` and the coin
travels there, filling the line behind it. While it is held up it rocks where it stopped.
If it fails, the place it stopped at gets a cross and the coin rolls back to the sender,
because that is where the money is.

Under `prefers-reduced-motion: reduce` the coin is simply where the money is.

## Props

| Prop       | Type                                | Default          | When you'd use it                                              |
| ---------- | ----------------------------------- | ---------------- | -------------------------------------------------------------- |
| `steps`    | `string[]`                          | none             | Three or four places. Use words your customer would use.       |
| `at`       | `number`                            | none             | Where it is now. When it fails, where it stopped.              |
| `status`   | `"moving" \| "waiting" \| "failed"` | `"moving"`       | `"waiting"` as soon as it takes longer than usual.             |
| `message`  | `string`                            | none             | Say what happened, and what happens next.                      |
| `duration` | `number`                            | `0.7`            | Seconds between two places.                                    |
| `ease`     | `string`                            | `"power2.inOut"` | `none` for a steady roll.                                      |
| `rock`     | `number`                            | `0.06`           | `0` keeps the coin still while it waits.                       |

Colours: everything is `currentColor`. Set `--money-trail-coin` for the coin and
`--money-trail-bg` to the colour behind it.

## Install

```bash
npx shadcn@latest add https://ijo-flame.vercel.app/r/money-trail.json
```

## Usage

```tsx
import { MoneyTrail } from "@/components/ijo/money-trail";

<MoneyTrail
  steps={["You", "Their bank", "Adébáyọ̀"]}
  at={1}
  status="waiting"
  message="The bank is slow today. It can take 10 minutes."
/>;
```

## Accessibility and performance

The places are a real list and the message is read out when it changes. State is shown by
position, a tick or a cross, never by colour alone. Only `transform` is animated.
