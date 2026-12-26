# Rate Hold

An exchange rate that is kept for a while, and says so when it changes.

## Dependencies

`gsap`, and `@gsap/react` for the React variant. No GSAP plugins.

## How it behaves

Most apps swap the amount while you are reading it. This one tells you. A thin line runs out
with the time. When it ends, `onExpire` is called once and you fetch a new rate. Pass it in
with a new `quoteId`: the amount counts to its new value and the message says how much more
or less they get. If the amount is the same it stays quiet.

Time comes from the clock and not from the animation. A tab that was asleep checks again as
soon as you look at it, so an old rate never looks alive.

Under `prefers-reduced-motion: reduce` the new amount is simply there.

## Props

| Prop       | Type                            | Default        | When you'd use it                                              |
| ---------- | ------------------------------- | -------------- | -------------------------------------------------------------- |
| `quoteId`  | `string \| number`              | none           | Change it with every new rate, even when the rate is the same. |
| `gets`     | `number`                        | none           | What the other person gets.                                    |
| `format`   | `(amount) => string`            | none           | How the amount is written. Round it here.                      |
| `rate`     | `string`                        | none           | The rate in words: `"1 USD is ₦1,512.40"`.                     |
| `seconds`  | `number`                        | none           | How long the rate is kept.                                     |
| `onExpire` | `() => void`                    | none           | Fetch a new rate.                                              |
| `say`      | `(state, difference) => string` | English        | Your own words, or another language.                           |
| `duration` | `number`                        | `0.9`          | Seconds the amount takes to count.                             |
| `ease`     | `string`                        | `"power2.out"` | `none` for a steady count.                                     |

Colours: everything is `currentColor`. Set `--rate-hold-line` for the line.

## Install

```bash
npx shadcn@latest add https://ijo-flame.vercel.app/r/rate-hold.json
```

## Usage

```tsx
import { RateHold } from "@/components/ijo/rate-hold";

<RateHold
  quoteId={quote.id}
  gets={quote.gets}
  rate={quote.words}
  seconds={30}
  format={(n) => `₦${Math.round(n).toLocaleString("en-NG")}`}
  onExpire={fetchQuote}
/>;
```

If they get less than before, ask again before you send. In the demo the button changes from
"Send" to "Send anyway". Always check the rate on your server too: this only shows the time.

## Accessibility and performance

The message is read out when it changes. The seconds are not, because that would never stop.
The change is said in words, never by colour alone. Only `transform` is animated.
