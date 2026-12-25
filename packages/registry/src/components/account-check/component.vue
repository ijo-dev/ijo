<script setup lang="ts">
/**
 * An account number that tells you whose it is. One mark fills for every digit, and when
 * the last one lands the owner is looked up and the name rises out of the line.
 * An answer that arrives after the number has changed is ignored.
 * Under `prefers-reduced-motion: reduce` the marks and the name simply appear.
 */
import { computed, nextTick, onMounted, onUnmounted, ref, useId } from "vue";
import gsap from "gsap";

const props = withDefaults(
  defineProps<{
    label: string;
    onLookup: (number: string) => Promise<string | null>;
    digits?: number;
    notFoundLabel?: string;
    errorLabel?: string;
    duration?: number;
    ease?: string;
  }>(),
  {
    digits: 10,
    notFoundLabel: "No account has that number. Check the digits.",
    errorLabel: "We couldn't check that. Try again.",
    duration: 0.5,
    ease: "power3.out",
  },
);

const id = useId();
const scope = ref<HTMLElement | null>(null);
const value = ref("");
const name = ref("");
const state = ref<"typing" | "checking" | "found" | "missing" | "error">("typing");
let asked = "";

const says = computed(
  () =>
    ({
      typing: "",
      checking: "Checking",
      found: name.value,
      missing: props.notFoundLabel,
      error: props.errorLabel,
    })[state.value],
);
const marks = () => [
  ...(scope.value?.querySelectorAll<HTMLElement>("[data-slot='account-check-mark']") ?? []),
];

const play = async () => {
  await nextTick();
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const all = marks();
  const full = value.value.length === props.digits;
  gsap.killTweensOf(all);
  all.forEach((mark, i) =>
    gsap.to(mark, {
      scaleX: i < value.value.length ? (full ? 1.5 : 1) : 0,
      duration: still ? 0 : 0.18,
      ease: "power2.out",
    }),
  );
  if (state.value === "checking" && !still)
    gsap.fromTo(
      all,
      { opacity: 1 },
      { opacity: 0.35, duration: 0.4, stagger: { each: 0.06, repeat: -1, yoyo: true } },
    );
  else gsap.to(all, { opacity: 1, duration: 0.15 });
  if (state.value === "found" && !still)
    gsap.from(scope.value!.querySelector("[data-slot='account-check-name']"), {
      yPercent: 110,
      duration: props.duration,
      ease: props.ease,
    });
};

const answer = (number: string, next: typeof state.value, owner = "") => {
  if (asked !== number) return;
  name.value = owner;
  state.value = next;
  play();
};

const lookup = (number: string) => {
  asked = number;
  state.value = "checking";
  play();
  props.onLookup(number).then(
    (owner) => answer(number, owner ? "found" : "missing", owner ?? ""),
    () => answer(number, "error"),
  );
};

const onInput = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const next = input.value.replace(/\D/g, "").slice(0, props.digits);
  input.value = next;
  if (next === value.value) return;
  value.value = next;
  asked = "";
  if (next.length === props.digits) return lookup(next);
  state.value = "typing";
  play();
};

onMounted(() => gsap.set(marks(), { scaleX: 0 }));
onUnmounted(() => gsap.killTweensOf(marks()));
</script>

<template>
  <div ref="scope" data-slot="account-check" :data-state="state">
    <label :for="id" data-slot="account-check-label">{{ props.label }}</label>
    <input
      :id="id"
      data-slot="account-check-input"
      inputmode="numeric"
      autocomplete="off"
      :aria-describedby="`${id}-says`"
      :aria-invalid="state === 'missing' || undefined"
      :value="value"
      @input="onInput"
    />
    <span aria-hidden="true" data-slot="account-check-marks" class="marks">
      <span v-for="i in props.digits" :key="i" class="slot">
        <span class="rail" />
        <span data-slot="account-check-mark" class="mark" />
      </span>
    </span>
    <div :id="`${id}-says`" role="status" data-slot="account-check-says" class="says">
      <span
        :key="state + name"
        :data-slot="state === 'found' ? 'account-check-name' : undefined"
        class="line"
        >{{ says }}</span
      >
    </div>
    <button
      v-if="state === 'error'"
      type="button"
      data-slot="account-check-retry"
      @click="lookup(value)"
    >
      Check again
    </button>
  </div>
</template>

<style scoped>
input {
  display: block;
  width: 100%;
  font-variant-numeric: tabular-nums;
}
.marks {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  gap: 4px;
  overflow: hidden;
}
.slot {
  position: relative;
  height: 2px;
}
.rail,
.mark {
  position: absolute;
  inset: 0;
  background: currentColor;
}
.rail {
  opacity: 0.2;
}
.mark {
  transform: scaleX(0);
}
.says {
  overflow: hidden;
  min-height: 1.5em;
}
.line {
  display: block;
}
</style>
