/**
 * Everything that shipped, newest first. The changelog reads this; add a release
 * at the top. `components` are registry names shown as live previews; `visual`
 * picks a custom illustration for releases that are about the site itself.
 */
export type Release = {
  /** ISO date, e.g. "2026-10-26". */
  date: string;
  title: string;
  /** One or two plain sentences: what changed for the reader. */
  summary: string;
  changes: string[];
  /** Up to three registry names to preview. */
  components?: string[];
  /** Further components to link to, by name, without a preview. */
  more?: string[];
  visual?: "canvas";
};

export const releases: Release[] = [
  {
    date: "2026-12-26",
    title: "The rate moved, and it tells you",
    summary:
      "Rate Hold. It keeps an exchange rate for a while, shows the time running out, and never swaps the amount behind your back.",
    components: ["rate-hold"],
    changes: [
      "A thin line runs out with the time. When a new rate comes in, the amount counts to it and says how much more or less they get.",
      "If the new rate is the same, it stays quiet.",
      "It reads the clock, so a tab that was asleep can't show an old rate as if it still counts.",
      "The library page no longer draws itself twice, so a press on a slow phone isn't lost.",
    ],
  },
  {
    date: "2026-12-25",
    title: "Where is my money?",
    summary:
      "Money Trail and Account Check. One for the minutes after you press send, one for the seconds before. Both are free, and made for slow banks and small phones.",
    components: ["money-trail", "account-check"],
    changes: [
      "Money Trail shows a transfer on its way, held up, arrived, or rolled back to you. It says so in words, not only in colour.",
      "Account Check counts the digits as you type, then brings up the owner's name before any money moves. Numbers pasted with spaces work.",
      "Number Roller's comma now sits close to the digits beside it.",
      "Move a slider before the page has finished loading and it still counts. On a slow connection it used to be ignored.",
    ],
  },
  {
    date: "2026-12-25",
    title: "Three for anything with money in it",
    summary:
      "Hold to Confirm, Number Roller and Sliding Tabs. The small moments a payments app gets wrong: sending by mistake, a balance that jumps, and losing track of which view you're in.",
    components: ["hold-to-confirm", "number-roller", "sliding-tabs"],
    changes: [
      "Hold to Confirm fills while you hold it and only acts when it is full. It works from a keyboard, and a screen reader is asked twice instead.",
      "Number Roller moves only the digits that changed, and counts them from the right, so a number can grow without everything shifting.",
      "Sliding Tabs measures its own labels, so they can be any width. It is a real radio group underneath.",
      'The prompt box knows the words for these: try "stop people sending money by mistake".',
    ],
  },
  {
    date: "2026-10-26",
    title: "What do you want to animate?",
    summary:
      "The home page now opens with a prompt box. Describe the motion in your own words and Ijó finds the component, shows it live and writes the prompt for your AI agent.",
    components: ["card-stack"],
    changes: [
      "Matching runs in your browser from each component's name, tags and everyday phrases. No AI, nothing sent, and it answers at once on slow data.",
      "The answer shows which of your words found it, with Copy prompt for Claude Code, Cursor or any agent.",
      "Examples roll through the empty box one at a time, and Try this example fills one in.",
      "Phones get a floating dock at the bottom for Home, Library, Search, Docs and Changelog.",
      "Clicking outside search now closes it, and the page behind dims properly.",
      "Drag along this changelog's ruler to travel through time, on a phone or a laptop.",
      "On a phone, search fills the screen like native search, with Cancel, your recent components, and Back to close it.",
      "Text fields are 16px on phones, so iPhone Safari no longer zooms in when you tap them.",
    ],
  },
  {
    date: "2026-10-26",
    title: "A darker canvas, a faster search",
    summary:
      "The site now sits on a near-black canvas, so the purple and the demos carry the colour. Search, the library and this changelog were redesigned.",
    visual: "canvas",
    changes: [
      "The canvas is #0b0a0e, down from #17161b. Every surface steps up from there, and text contrast went up across the site.",
      "Search is a compact list grouped by category, with filters you can step through with Tab, highlighted matches and the docs pages.",
      "Search no longer loads live previews, so it opens at once on a slow connection.",
      "The library has a featured component, tabs with counts and quieter cards.",
      "This changelog became a timeline you scroll back through.",
    ],
  },
  {
    date: "2026-10-20",
    title: "JetBrains Mono and ⌘K",
    summary:
      "The site is set in JetBrains Mono for a firmer, more technical frame, and search opens from anywhere.",
    changes: [
      "Press ⌘K, Ctrl+K or / on any page to search.",
      "Demos keep Schibsted Grotesk, so they still read like real products.",
      "Phones tint their browser bar to match the canvas.",
    ],
  },
  {
    date: "2026-10-20",
    title: "Twelve new components",
    summary:
      "Text, buttons, scroll, menus and UI. Each one is under 3 KB gzipped, respects reduced motion, and comes with React, Vue and HTML code.",
    components: ["text-reveal", "card-stack", "magnetic-button"],
    more: [
      "word-roller",
      "scramble-text",
      "jiggly-button",
      "scroll-reveal",
      "pinned-scroll",
      "image-reveal",
      "marquee",
      "accordion",
      "drawer-menu",
    ],
    changes: [
      "Every prop drives the customise panel, the props table and the code you copy.",
      "Scroll components can follow a scrolling box, not only the page.",
      "Each component has a smoke test on a desktop and a phone screen.",
    ],
  },
  {
    date: "2026-10-14",
    title: "The first component",
    summary: "The library, the site and the install flow, with Rise In as the first component.",
    components: ["rise-in"],
    changes: [
      "Install any component with one npx shadcn add command, or copy the code.",
      "Design tokens drive the site and the Tailwind theme.",
      "Checks run on every change: lint, types, a build and browser tests.",
    ],
  },
];
