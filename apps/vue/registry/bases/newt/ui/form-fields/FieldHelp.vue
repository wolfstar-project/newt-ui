<script setup lang="ts">
import {
  computed,
  onBeforeUnmount,
  onMounted,
  watch,
  type HTMLAttributes,
} from "vue"

import { cn } from "@/lib/utils"

import { useFieldContext } from "."

/*
 * `help` is the field's description; `error` colours the text and announces
 * it, because a validation message that appears after a submit is useless to
 * a reader who never sees it. Inside a `Field`, the control lists the
 * description in its `aria-describedby`, and the error while it is invalid.
 */
const {
  class: className,
  variant = "help",
  id,
} = defineProps<{
  class?: HTMLAttributes["class"]
  variant?: "help" | "error"
  id?: string
}>()

const field = useFieldContext()
const kind = computed(() =>
  variant === "error" ? ("error" as const) : ("description" as const)
)
const ownId = computed(
  () => id ?? (kind.value === "error" ? field?.errorId : field?.descriptionId)
)

/* Registered after mount, so the server render and hydration agree. */
let unregister: (() => void) | undefined
onMounted(() => {
  watch(
    [kind, ownId],
    ([nextKind, nextId]) => {
      unregister?.()
      unregister =
        field && nextId ? field.register(nextKind, nextId) : undefined
    },
    { immediate: true }
  )
})
onBeforeUnmount(() => unregister?.())
</script>

<template>
  <span
    :id="ownId"
    :role="variant === 'error' ? 'alert' : undefined"
    :class="
      cn(
        'text-[length:var(--newt-font-size-xs)] font-[number:var(--newt-font-weight-normal)] leading-[var(--newt-line-height-tight)]',
        variant === 'error'
          ? 'text-newt-text-danger'
          : 'text-newt-text-secondary',
        field && '-mt-[var(--newt-space-1)]',
        className
      )
    "
  >
    <slot />
  </span>
</template>
