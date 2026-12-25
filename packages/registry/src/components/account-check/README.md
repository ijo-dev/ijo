# Account Check

An account number field that finds whose it is, before any money moves.

## Dependencies

`gsap`, and `@gsap/react` for the React variant. No GSAP plugins.

## How it behaves

One mark fills for every digit. When the last one lands the marks close into a line, the
owner is looked up, and the name rises out of it. Pasted numbers with spaces work. An
answer for a number that has since changed is ignored.

Under `prefers-reduced-motion: reduce` the marks and the name simply appear.

## Props

| Prop               | Type                                           | Default        | When you'd use it                                       |
| ------------------ | ---------------------------------------------- | -------------- | ------------------------------------------------------- |
| `label`            | `string`                                       | none           | What the field is called.                               |
| `onLookup`         | `(number: string) => Promise<string \| null>`  | none           | Ask your own server. Resolve `null` when nobody has it. |
| `digits`           | `number`                                       | `10`           | How long an account number is where you are.            |
| `notFoundLabel`    | `string`                                       | see the source | Say what to do next.                                    |
| `errorLabel`       | `string`                                       | see the source | For a dropped connection. It offers to check again.     |
| `duration`         | `number`                                       | `0.5`          | Seconds the name takes to come up.                      |
| `ease`             | `string`                                       | `"power3.out"` | `back.out(1.4)` goes slightly past and settles.         |
| `wrapperClassName` | `string`                                       | none           | Style the whole field. `className` goes on the input.   |

## Install

```bash
npx shadcn@latest add https://ijo-flame.vercel.app/r/account-check.json
```

## Usage

```tsx
import { AccountCheck } from "@/components/ijo/account-check";

<AccountCheck label="Account number" onLookup={(number) => findOwner(number)} />;
```

## Accessibility and performance

It is one normal text field, not ten boxes, so paste, autofill and screen readers work.
The name is read out when it arrives. Only `transform` and `opacity` are animated.
