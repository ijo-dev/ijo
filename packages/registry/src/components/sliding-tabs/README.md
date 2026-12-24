# Sliding Tabs

A row of choices with one marker that slides to whichever you pick.

## Dependencies

`gsap`, and `@gsap/react` for the React variant. No GSAP plugins.

## How it behaves

One marker sits under the chosen item. Pick another and it slides across, stretching a
little on the way and settling back to shape. It is measured from the page, so items can
be any width, and it follows a resize without animating.

Pick again half-way and it carries on from where it is.

Under `prefers-reduced-motion: reduce` the marker is simply under the new choice.

## Props

| Prop              | Type                      | Default        | When you'd use it                                           |
| ----------------- | ------------------------- | -------------- | ----------------------------------------------------------- |
| `label`           | `string`                  | `"View"`       | What is being chosen, for screen readers.                   |
| `defaultIndex`    | `number`                  | `0`            | Which one starts chosen.                                    |
| `onChange`        | `(index: number) => void` | none           | Change what is shown below.                                 |
| `duration`        | `number`                  | `0.4`          | Keep it under 0.5s; the content has already changed.        |
| `stretch`         | `number`                  | `0.3`          | `0` for a plain slide. A lot looks like jelly.              |
| `ease`            | `string`                  | `"power3.out"` | `back.out(1.4)` goes slightly past and settles.             |
| `markerClassName` | `string`                  | none           | The marker's background and corners. It has none by itself. |

## Install

```bash
npx shadcn@latest add https://ijo-flame.vercel.app/r/sliding-tabs.json
```

## Usage

```tsx
import { SlidingTabs, SlidingTabsItem } from "@/components/ijo/sliding-tabs";

<SlidingTabs label="Show sales for" onChange={setRange} markerClassName="rounded-lg bg-white">
  <SlidingTabsItem className="px-4 py-3">Today</SlidingTabsItem>
  <SlidingTabsItem className="px-4 py-3">This week</SlidingTabsItem>
  <SlidingTabsItem className="px-4 py-3">This year</SlidingTabsItem>
</SlidingTabs>;
```

## Accessibility and performance

It is a real radio group: Tab reaches it once and the arrow keys move the choice. The
slide is `transform` only. The marker's width is set once per change, never animated.
