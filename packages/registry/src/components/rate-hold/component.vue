<script setup lang="ts">
/**
 * An exchange rate that is kept for a while. A line runs out with the time, and when a
 * new rate comes in the amount counts to its new value and says what changed.
 * Listen for `expire` and fetch a new rate there. Change `quoteId` with every new rate.
 * Under `prefers-reduced-motion: reduce` the new amount is simply there.
 */
import { computed, onMounted, onUnmounted, reactive, ref, watch } from "vue";
import gsap from "gsap";

type State = "held" | "asking" | "less" | "more";

const props = withDefaults(
  defineProps<{
    quoteId: string | number;
    gets: number;
    format: (amount: number) => string;
    rate: string;
    seconds: number;
    say?: (state: State, difference: string) => string;
    duration?: number;
    ease?: string;
  }>(),
  {
    say: (state: State, difference: string) =>
      ({
        held: "",
        asking: "Time is up. Getting a new rate.",
        less: `The rate moved. They get ${difference} less.`,
        more: `The rate moved. They get ${difference} more.`,
      })[state],
    duration: 0.9,
    ease: "power2.out",
  },
);
const emit = defineEmits<{ expire: [] }>();

const shown = reactive({ value: props.gets });
const change = ref(0);
const over = ref(false);
const ms = ref(props.seconds * 1000);
const left = computed(() => Math.ceil(ms.value / 1000));
const time = computed(() => `${Math.floor(left.value / 60)}:${String(left.value % 60).padStart(2, "0")}`);
const state = computed<State>(() =>
  over.value ? "asking" : change.value < 0 ? "less" : change.value > 0 ? "more" : "held",
);
let end = 0;
let timer = 0;

// Time comes from the clock, so a sleeping tab can't keep an old rate alive.
const check = () => {
  window.clearTimeout(timer);
  if (over.value) return;
  const whole = props.seconds * 1000;
  ms.value = Math.max(0, end - Date.now());
  if (ms.value > 0) {
    timer = window.setTimeout(check, 1000 - ((whole - ms.value) % 1000) || 1000);
    return;
  }
  over.value = true;
  emit("expire");
};

const keep = () => {
  over.value = false;
  end = Date.now() + props.seconds * 1000;
  check();
};

onMounted(() => {
  keep();
  document.addEventListener("visibilitychange", check);
});
watch(
  () => props.quoteId,
  () => {
    keep();
  },
);
watch(
  () => [props.quoteId, props.gets] as const,
  ([, gets], [, before]) => {
    change.value = gets - before;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.to(shown, { value: gets, duration: calm ? 0 : props.duration, ease: props.ease, overwrite: true });
  },
);
onUnmounted(() => {
  window.clearTimeout(timer);
  document.removeEventListener("visibilitychange", check);
  gsap.killTweensOf(shown);
});
</script>

<template>
  <div data-slot="rate-hold" :data-state="state" class="hold">
    <p data-slot="rate-hold-amount" class="amount">
      <span aria-hidden="true">{{ props.format(shown.value) }}</span>
      <span class="real">{{ props.format(props.gets) }}</span>
    </p>
    <span aria-hidden="true" data-slot="rate-hold-line" class="line">
      <span class="rail" />
      <span
        data-slot="rate-hold-fill"
        class="fill"
        :style="{ transform: `scaleX(${ms / (props.seconds * 1000)})`, transition: over ? 'none' : undefined }"
      />
    </span>
    <p data-slot="rate-hold-rate" class="rate">
      <span>{{ props.rate }}</span>
      <span role="timer" aria-live="off">{{ time }}</span>
    </p>
    <p data-slot="rate-hold-message" role="status" class="message">
      {{ props.say(state, props.format(Math.abs(change))) }}
    </p>
  </div>
</template>

<style scoped>
.hold {
  position: relative;
}
p {
  margin: 0;
}
.amount,
.rate {
  font-variant-numeric: tabular-nums;
}
.real {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
.line {
  position: relative;
  display: block;
  height: 2px;
  margin: 12px 0;
}
.line > span {
  position: absolute;
  inset: 0;
  background: currentColor;
}
.rail {
  opacity: 0.2;
}
.line > .fill {
  background: var(--rate-hold-line, currentColor);
  transform-origin: 0 50%;
  /* The clock moves it once a second. This joins the steps into one slow pull. */
  transition: transform 1s linear;
}
.rate {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}
.message {
  margin-top: 8px;
  min-height: 1lh;
}
</style>
