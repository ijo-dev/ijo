<script setup lang="ts">
/**
 * A button you press and hold. It fills as you hold, and only acts when it is full.
 * Listen for `confirm`. Attributes fall through to <button>.
 * Under `prefers-reduced-motion: reduce` the button doesn't sink; the fill stays,
 * because it is the only thing telling you how long is left.
 */
import { onUnmounted, ref } from "vue";
import gsap from "gsap";

const props = withDefaults(
  defineProps<{ doneLabel?: string; duration?: number; release?: number; press?: number }>(),
  { doneLabel: "Done", duration: 1.2, release: 0.3, press: 0.97 },
);
const emit = defineEmits<{ confirm: [] }>();

const button = ref<HTMLButtonElement | null>(null);
const fill = ref<HTMLElement | null>(null);
const done = ref(false);
const asked = ref(false);

const sink = (scale: number) => {
  if (!button.value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  gsap.to(button.value, { scale, duration: 0.2, ease: "power2.out", overwrite: "auto" });
};

const finish = () => {
  done.value = true;
  sink(1);
  emit("confirm");
};

const start = () => {
  if (done.value || !fill.value) return;
  sink(props.press);
  const left = 1 - Number(gsap.getProperty(fill.value, "scaleX"));
  gsap.to(fill.value, {
    scaleX: 1,
    duration: props.duration * left,
    ease: "none",
    overwrite: true,
    onComplete: finish,
  });
};

const stop = () => {
  if (done.value || !fill.value) return;
  sink(1);
  gsap.to(fill.value, { scaleX: 0, duration: props.release, ease: "power2.out", overwrite: true });
};

const onDown = (event: PointerEvent) => event.button === 0 && start();
const onKeyDown = (event: KeyboardEvent) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  if (!event.repeat) start();
};
const onKeyUp = (event: KeyboardEvent) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  event.preventDefault();
  stop();
};
// detail is 0 only for a click nobody could hold, such as a screen reader's.
const onClick = (event: MouseEvent) => {
  if (event.detail !== 0 || done.value) return;
  if (asked.value) finish();
  else asked.value = true;
};

onUnmounted(() => gsap.killTweensOf([button.value, fill.value]));
</script>

<template>
  <button
    ref="button"
    type="button"
    data-slot="hold-to-confirm"
    :data-done="done || undefined"
    :aria-disabled="done || undefined"
    class="hold"
    @pointerdown="onDown"
    @pointerup="stop"
    @pointerleave="stop"
    @pointercancel="stop"
    @contextmenu.prevent
    @keydown="onKeyDown"
    @keyup="onKeyUp"
    @blur="stop"
    @click="onClick"
  >
    <span ref="fill" aria-hidden="true" data-slot="hold-to-confirm-fill" class="fill" />
    <span class="label" aria-live="polite">
      <template v-if="done">{{ props.doneLabel }}</template>
      <template v-else-if="asked">Press again to confirm</template>
      <slot v-else />
    </span>
  </button>
</template>

<style scoped>
.hold {
  position: relative;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.fill {
  position: absolute;
  inset: 0;
  background: currentColor;
  opacity: 0.15;
  transform: scaleX(0);
  transform-origin: 0 50%;
}
.label {
  position: relative;
}
</style>
