<script setup lang="ts">
import type { ButtonHTMLAttributes, Component, HTMLAttributes } from "vue"
import {
  Comment,
  computed,
  Fragment,
  isVNode,
  type VNode,
  type VNodeArrayChildren,
} from "vue"

import { cn } from "@/lib/utils"

import { type ButtonVariants, buttonVariants } from "."

const {
  as,
  href,
  variant,
  size,
  type = "button",
  disabled = false,
  class: className,
  emoji,
  emojiAlt = "",
  /*
   * `launchIcon` needs `undefined` to mean "let the variant decide" — but Vue
   * casts an absent prop typed `boolean` to `false` unless it has a default.
   * The default `undefined` is what keeps that cast from firing, so the `??`
   * below ever sees anything but `false`.
   */
  launchIcon = undefined,
  loading = false,
  fullWidth = false,
} = defineProps<{
  /**
   * The element or component to render. Defaults to `button`, or to `a`
   * when `href` is set; pass `NuxtLink` or `RouterLink` to keep client
   * navigation.
   */
  as?: string | Component
  /** Render a link to this URL. */
  href?: string
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  type?: ButtonHTMLAttributes["type"]
  disabled?: boolean
  class?: HTMLAttributes["class"]
  /** Emoji image URL, rendered before the label. */
  emoji?: string
  /** Accessible name for `emoji`; empty (the default) hides it from readers. */
  emojiAlt?: string
  /** Link-out glyph after the label. Defaults on for `variant="link"`. */
  launchIcon?: boolean
  /**
   * Show three dots over the label and ignore clicks. The button keeps its
   * width, its accessible name and its focus, and sets `aria-busy`.
   */
  loading?: boolean
  /** Fill the width of the container. */
  fullWidth?: boolean
}>()

const emit = defineEmits<{
  /** Not emitted while the button is disabled or loading. */
  click: [event: MouseEvent]
}>()

const slots = defineSlots<{
  /** The label. */
  default?: () => VNode[]
  /** Content before the label, such as an icon component or a unicode emoji. */
  leading?: () => VNode[]
  /** Content after the label, before the link-out glyph. */
  trailing?: () => VNode[]
}>()

/*
 * Whether a slot renders anything. A slot that is passed but empty, such as
 * `<template #leading><Icon v-if="cond" /></template>`, yields only a comment
 * or an empty fragment, and must not leave a box that takes a gap. Of the
 * other child values, these render nothing; any other text renders.
 */
const NOTHING = new Set<unknown>([null, undefined, true, false, ""])

function visible(nodes: VNodeArrayChildren): boolean {
  return nodes.some((node) => {
    if (Array.isArray(node)) return visible(node)
    if (!isVNode(node)) return !NOTHING.has(node)
    if (node.type === Comment) return false
    if (node.type === Fragment) {
      return Array.isArray(node.children) && visible(node.children)
    }
    return true
  })
}

function renders(slot: (() => VNode[]) | undefined): boolean {
  return slot !== undefined && visible(slot())
}

const showLaunch = computed(() => launchIcon ?? variant === "link")
const tag = computed(() => as ?? (href === undefined ? "button" : "a"))
/*
 * A link has no `disabled`: it loses its `href` instead, which takes it out of
 * the tab order, and says so with `aria-disabled`.
 */
const isButton = computed(() => tag.value === "button")

/*
 * A loading button stays focusable, so it must stop the click itself,
 * including the one `Enter` and `Space` fire. So must a disabled link or
 * router component, which has no native `disabled`.
 */
function onClick(event: MouseEvent) {
  if (loading || disabled) {
    event.preventDefault()
    return
  }
  emit("click", event)
}

const dotDelays = [0, 0.2, 0.4]
</script>

<template>
  <component
    :is="tag"
    :type="isButton ? type : undefined"
    :href="disabled ? undefined : href"
    :disabled="isButton ? disabled : undefined"
    :aria-disabled="!isButton && disabled ? true : undefined"
    :aria-busy="loading || undefined"
    :class="
      cn(
        buttonVariants({
          variant,
          size,
          fullWidth,
          loading,
          labelled: renders(slots.default),
        }),
        className
      )
    "
    @click="onClick"
  >
    <img
      v-if="emoji"
      :src="emoji"
      :alt="emojiAlt"
      :aria-hidden="emojiAlt === '' ? true : undefined"
      :draggable="false"
      class="h-[1.375em] w-[1.375em] shrink-0 object-contain align-bottom"
    />
    <!--
      Leading and trailing content sit in their own box, so the button's gap
      separates an icon component or a unicode emoji from the label. No label
      box without a label: an empty box would still take a gap.
    -->
    <span
      v-if="renders(slots.leading)"
      class="inline-flex shrink-0 items-center"
    >
      <slot name="leading" />
    </span>
    <span v-if="renders(slots.default)" class="truncate"><slot /></span>
    <span
      v-if="renders(slots.trailing)"
      class="inline-flex shrink-0 items-center"
    >
      <slot name="trailing" />
    </span>
    <!-- The "opens elsewhere" glyph Discord puts on link buttons. -->
    <svg
      v-if="showLaunch"
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      class="h-4 w-4 shrink-0"
    >
      <path
        fill="currentColor"
        d="M10 5a1 1 0 0 0 0 2h6.59L4.3 19.3a1 1 0 1 0 1.4 1.4L18 8.42V15a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1h-9Z"
      />
    </svg>
    <!-- Three pulsing dots over the hidden label while the button loads. -->
    <span
      v-if="loading"
      data-button-dots=""
      aria-hidden="true"
      class="absolute inset-0 flex items-center justify-center gap-[2px] animate-[newt-button-dots-in_var(--newt-duration-slow)_var(--newt-ease-out)] motion-reduce:animate-none"
    >
      <span
        v-for="delay in dotDelays"
        :key="delay"
        class="h-[6px] w-[6px] rounded-[var(--newt-radius-full)] bg-current animate-[newt-button-dot_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
        :style="{ animationDelay: `${delay}s` }"
      />
    </span>
  </component>
</template>

<style>
@keyframes newt-button-dots-in {
  from {
    opacity: 0;
  }
}
@keyframes newt-button-dot {
  0%,
  100% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(0.8);
    opacity: 0.3;
  }
}
</style>
