<script setup lang="ts">
import { computed, provide, ref, watch, type HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

import { checkboxGroupKey } from "."

/*
 * Several answers out of a visible list, where a radio group takes one. The
 * group owns the set of chosen values; each row is the form-fields
 * `Checkbox`, a Reka Checkbox that owns the role, the space bar and the
 * hidden input a form reads.
 */
const {
  class: className,
  modelValue = undefined,
  defaultValue = [],
  label,
  name,
  disabled = false,
} = defineProps<{
  class?: HTMLAttributes["class"]
  /** Controlled selection (use with v-model). */
  modelValue?: readonly string[]
  defaultValue?: readonly string[]
  /** Accessible name for the group. */
  label?: string
  /** Shared `name` of the rows. A form then receives one entry per checked row. */
  name?: string
  /** Disables every row. */
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: "update:modelValue", value: readonly string[]): void
}>()

const internal = ref<readonly string[]>(modelValue ?? defaultValue)
watch(
  () => modelValue,
  (next) => {
    if (next !== undefined) internal.value = next
  }
)

const values = computed(() => modelValue ?? internal.value)

function toggle(value: string) {
  const next = values.value.includes(value)
    ? values.value.filter((each) => each !== value)
    : [...values.value, value]
  if (modelValue === undefined) internal.value = next
  emit("update:modelValue", next)
}

provide(checkboxGroupKey, {
  values,
  toggle,
  name: computed(() => name),
  disabled: computed(() => disabled),
})
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    :class="cn('flex flex-col gap-[var(--newt-space-3)]', className)"
  >
    <slot />
  </div>
</template>
