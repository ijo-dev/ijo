<script setup lang="ts">
/**
 * Shows where a transfer is. The coin moves from place to place, rocks while it waits,
 * and rolls all the way back to the sender if it fails.
 * Under `prefers-reduced-motion: reduce` the coin is simply where the money is.
 */
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import gsap from "gsap";

const props = withDefaults(
  defineProps<{
    steps: string[];
    at: number;
    status?: "moving" | "waiting" | "failed";
    message?: string;
    duration?: number;
    ease?: string;
    rock?: number;
  }>(),
  { status: "moving", message: "", duration: 0.7, ease: "power2.inOut", rock: 0.06 },
);

const fill = ref<HTMLElement | null>(null);
const runner = ref<HTMLElement | null>(null);
const last = computed(() => props.steps.length - 1);
const failed = computed(() => props.status === "failed");
const arrived = computed(() => !failed.value && props.at >= last.value);
const edge = computed(() => `${50 / props.steps.length}%`);
const passed = (i: number) => !failed.value && (i < props.at || arrived.value);
const stopped = (i: number) => failed.value && i === props.at;

const go = (instant: boolean) => {
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const to = failed.value ? 0 : props.at / last.value;
  const now = Number(gsap.getProperty(fill.value, "scaleX"));
  const gaps = Math.max(1, Math.abs(to - now) * last.value);
  const move = {
    duration: instant || calm ? 0 : props.duration * gaps,
    ease: props.ease,
    overwrite: true,
  };
  gsap.to(fill.value, { scaleX: to, ...move });
  gsap.to(runner.value, {
    xPercent: to * 100,
    ...move,
    onComplete: () => {
      if (props.status !== "waiting" || calm || !props.rock) return;
      gsap.to(runner.value, {
        xPercent: (to + props.rock / last.value) * 100,
        duration: 1.1,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    },
  });
};

onMounted(() => go(true));
watch(() => [props.at, props.status, last.value], () => go(false), { flush: "post" });
onUnmounted(() => gsap.killTweensOf([fill.value, runner.value]));
</script>

<template>
  <div data-slot="money-trail" :data-status="arrived ? 'arrived' : props.status" class="trail">
    <div aria-hidden="true" data-slot="money-trail-line" class="line" :style="{ left: edge, right: edge }">
      <span class="rail" />
      <span ref="fill" data-slot="money-trail-fill" class="fill" />
      <span ref="runner" data-slot="money-trail-runner" class="runner">
        <span data-slot="money-trail-coin" class="coin" />
      </span>
    </div>
    <ol :style="{ gridTemplateColumns: `repeat(${props.steps.length}, minmax(0, 1fr))` }">
      <li
        v-for="(step, i) in props.steps"
        :key="step"
        data-slot="money-trail-step"
        :aria-current="!arrived && i === (failed ? 0 : props.at) ? 'step' : undefined"
      >
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" :class="{ over: passed(i) }">
          <circle cx="12" cy="12" r="12" class="bg" />
          <circle
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="2"
            :fill="passed(i) ? 'currentColor' : 'none'"
            :opacity="passed(i) || stopped(i) ? 1 : 0.35"
          />
          <path v-if="passed(i)" d="M7.5 12.5l3 3 6-6.5" class="tick" />
          <path v-else-if="stopped(i)" d="M9 9l6 6M15 9l-6 6" class="cross" />
        </svg>
        {{ step }}
      </li>
    </ol>
    <p data-slot="money-trail-message" role="status">{{ props.message }}</p>
  </div>
</template>

<style scoped>
.trail {
  position: relative;
}
.line {
  position: absolute;
  top: 11px;
  height: 2px;
}
.line > span {
  position: absolute;
  inset: 0;
}
.rail,
.fill {
  background: currentColor;
}
.rail {
  opacity: 0.2;
}
.fill {
  transform: scaleX(0);
  transform-origin: 0 50%;
}
.runner {
  z-index: 2;
}
.coin {
  position: absolute;
  left: -8px;
  top: -7px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--money-trail-coin, currentColor);
}
ol {
  display: grid;
  margin: 0;
  padding: 0;
  list-style: none;
  text-align: center;
}
svg {
  position: relative;
  z-index: 1;
  display: block;
  margin: 0 auto 8px;
  fill: none;
}
.over {
  z-index: 3;
}
.bg {
  fill: var(--money-trail-bg, Canvas);
}
.tick,
.cross {
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.tick {
  stroke: var(--money-trail-bg, Canvas);
}
p {
  margin: 12px 0 0;
  text-align: center;
}
</style>
