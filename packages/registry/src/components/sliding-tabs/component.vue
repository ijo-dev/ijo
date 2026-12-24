<script setup lang="ts">
/**
 * A row of choices with one marker that slides to whichever you pick.
 * Put each choice in an element with data-slot="sliding-tabs-item". Listen for `change`.
 * Tab reaches it once, the arrow keys move the choice.
 * Under `prefers-reduced-motion: reduce` the marker is simply under the new choice.
 */
import { onMounted, onUnmounted, ref } from "vue";
import gsap from "gsap";

const props = withDefaults(
  defineProps<{
    label?: string;
    defaultIndex?: number;
    duration?: number;
    ease?: string;
    stretch?: number;
  }>(),
  { label: "View", defaultIndex: 0, duration: 0.4, ease: "power3.out", stretch: 0.3 },
);
const emit = defineEmits<{ change: [index: number] }>();

const scope = ref<HTMLElement | null>(null);
const marker = ref<HTMLElement | null>(null);
let index = props.defaultIndex;
let resized: ResizeObserver | undefined;

const items = () => [
  ...(scope.value?.querySelectorAll<HTMLElement>("[data-slot='sliding-tabs-item']") ?? []),
];

const place = (instant: boolean) => {
  const item = items()[index];
  const el = marker.value;
  if (!item || !el) return;
  const still = instant || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const travel =
    Math.abs(item.offsetLeft - Number(gsap.getProperty(el, "x"))) / Math.max(1, item.offsetWidth);
  const by = still ? 0 : Math.min(1, travel) * props.stretch;
  gsap.killTweensOf(el);
  gsap.set(el, { width: item.offsetWidth, height: item.offsetHeight, y: item.offsetTop });
  gsap.to(el, { x: item.offsetLeft, duration: still ? 0 : props.duration, ease: props.ease });
  gsap
    .timeline()
    .to(el, { scaleX: 1 + by, scaleY: 1 - by * 0.4, duration: still ? 0 : props.duration * 0.35 })
    .to(el, {
      scaleX: 1,
      scaleY: 1,
      duration: still ? 0 : props.duration * 0.65,
      ease: props.ease,
    });
};

const mark = () =>
  items().forEach((item, i) => {
    item.setAttribute("role", "radio");
    item.setAttribute("aria-checked", String(i === index));
    item.toggleAttribute("data-active", i === index);
    item.tabIndex = i === index ? 0 : -1;
  });

const choose = (next: number) => {
  if (next === index) return;
  index = next;
  mark();
  place(false);
  emit("change", next);
};

const onClick = (event: MouseEvent) => {
  const next = items().findIndex((item) => item.contains(event.target as Node));
  if (next >= 0) choose(next);
};

const onKeyDown = (event: KeyboardEvent) => {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const all = items();
  choose((index + step + all.length) % all.length);
  all[index]?.focus();
};

onMounted(() => {
  mark();
  // Reports once straight away, which puts the marker in place, then on every resize.
  resized = new ResizeObserver(() => place(true));
  if (scope.value) resized.observe(scope.value);
});
onUnmounted(() => {
  resized?.disconnect();
  gsap.killTweensOf(marker.value);
});
</script>

<template>
  <div
    ref="scope"
    role="radiogroup"
    :aria-label="props.label"
    data-slot="sliding-tabs"
    class="tabs"
    @click="onClick"
    @keydown="onKeyDown"
  >
    <span ref="marker" aria-hidden="true" data-slot="sliding-tabs-marker" class="marker" />
    <slot />
  </div>
</template>

<style scoped>
.tabs {
  position: relative;
  display: inline-flex;
}
.marker {
  position: absolute;
  top: 0;
  left: 0;
}
.tabs :slotted([data-slot="sliding-tabs-item"]) {
  position: relative;
  cursor: pointer;
}
</style>
