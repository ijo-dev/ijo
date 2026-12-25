<script setup lang="ts">
/**
 * Rolls each digit of a number to its new value, like the counter on an old fuel pump.
 * Pass the number as people read it: value="₦1,250,000".
 * Under `prefers-reduced-motion: reduce` the new number is simply there.
 */
import { computed, nextTick, onMounted, onUnmounted, ref, useSlots, watch } from "vue";
import gsap from "gsap";

const props = withDefaults(
  defineProps<{
    value?: string;
    duration?: number;
    stagger?: number;
    ease?: string;
    countIn?: boolean;
  }>(),
  { value: "", duration: 0.8, stagger: 0.04, ease: "power3.out", countIn: true },
);

const slots = useSlots();
const scope = ref<HTMLElement | null>(null);
// The value prop, or plain text in the default slot.
const text = computed(() => props.value || String(slots.default?.()[0]?.children ?? "").trim());
const chars = computed(() => [...text.value]);
let first = true;

const reels = () =>
  scope.value ? [...scope.value.querySelectorAll<HTMLElement>("[data-digit]")].reverse() : [];

const roll = async () => {
  await nextTick();
  const still =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || (first && !props.countIn);
  first = false;
  reels().forEach((reel, i) =>
    gsap.to(reel, {
      yPercent: -10 * Number(reel.dataset.digit),
      duration: still ? 0 : props.duration,
      delay: still ? 0 : i * props.stagger,
      ease: props.ease,
      overwrite: true,
    }),
  );
};

onMounted(roll);
watch(text, roll);
onUnmounted(() => gsap.killTweensOf(reels()));
</script>

<template>
  <span ref="scope" data-slot="number-roller" class="roller">
    <span class="sr-only">{{ text }}</span>
    <template v-for="(char, i) in chars" :key="chars.length - i + (/\d/.test(char) ? 'd' : 's')">
      <span v-if="/\d/.test(char)" aria-hidden="true" class="window">
        <span data-slot="number-roller-reel" :data-digit="char" class="reel">
          <span v-for="digit in 10" :key="digit" class="digit">{{ digit - 1 }}</span>
        </span>
      </span>
      <span v-else aria-hidden="true" class="sign">{{ char }}</span>
    </template>
  </span>
</template>

<style scoped>
.roller {
  position: relative;
  display: inline-flex;
  font-variant-numeric: tabular-nums;
}
.window {
  display: inline-block;
  height: 1lh;
  overflow: clip;
  -webkit-mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(transparent, #000 12%, #000 88%, transparent);
}
.reel {
  display: block;
}
.digit {
  display: block;
  height: 1lh;
}
.sign {
  white-space: pre;
  font-variant-numeric: normal;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
