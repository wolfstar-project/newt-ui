<script setup lang="ts">
import { computed, inject, useId, type HTMLAttributes } from "vue"
import { Checkbox } from "~~/registry/bases/newt/ui/form-fields"

import { cn } from "@/lib/utils"

import { checkboxGroupKey, type CheckboxOptionChecked } from "."

/* Attributes other than `class` land on the checkbox, not on the label. */
defineOptions({ inheritAttrs: false })

const {
  class: className,
  value,
  checked = undefined,
  description,
  disabled = false,
  required = false,
  ariaDescribedby,
  id: controlIdProp,
} = defineProps<{
  class?: HTMLAttributes["class"]
  /**
   * What this row stands for in the group's value. A row with `checked`
   * stays out of the group's value and submits this while ticked.
   */
  value?: string
  /**
   * Sets the row's state yourself instead of the group (use with
   * `v-model:checked`). Pass `"indeterminate"` for a row that stands for
   * others of which only some are ticked: it draws a dash and reads as mixed.
   */
  checked?: CheckboxOptionChecked
  /** The quieter line under the label, linked with `aria-describedby`. */
  description?: string
  disabled?: boolean
  required?: boolean
  /** Ids of more lines that describe the row, listed before the description. */
  ariaDescribedby?: string
  /** The checkbox's id. Each row makes its own when this is left out. */
  id?: string
}>()

const emit = defineEmits<{
  /** The state a press asks for, on a row with `checked`. */
  (e: "update:checked", value: boolean): void
}>()

const injected = inject(checkboxGroupKey)
if (injected === undefined) {
  throw new Error("<CheckboxOption> must be used inside a <CheckboxGroup>.")
}
const group = injected
if (value === undefined && checked === undefined) {
  throw new Error("<CheckboxOption> needs a `value` or a `checked`.")
}

const id = useId()
const labelId = `${id}-label`
const descriptionId = `${id}-description`
/*
 * Its own id, unless you pass one: inside a `Field`, a `Checkbox` would
 * otherwise take the field's id, the same for every row.
 */
const controlId = computed(() => controlIdProp ?? `${id}-control`)

const state = computed<CheckboxOptionChecked>(
  () => checked ?? (value !== undefined && group.values.value.includes(value))
)
const isDisabled = computed(() => group.disabled.value || disabled)

/* Each id once, in order: the caller's first, then the row's description. */
const describedBy = computed(() => {
  const ids = [
    ...new Set(
      [
        ...(ariaDescribedby ?? "").split(/\s+/),
        description ? descriptionId : "",
      ].filter((entry) => entry !== "")
    ),
  ]
  return ids.length > 0 ? ids.join(" ") : undefined
})

function onUpdate(next: CheckboxOptionChecked) {
  if (checked !== undefined) emit("update:checked", next === true)
  else if (value !== undefined) group.toggle(value)
}
</script>

<template>
  <!--
    The label wraps the box, so a press on the label or the description
    reaches it. `aria-labelledby` keeps the name to the label line: the
    description is linked as the description, not read as part of it.
  -->
  <label
    :class="
      cn(
        'flex min-w-0 items-start gap-[var(--newt-space-3)]',
        isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
        className
      )
    "
  >
    <!--
      The row carries the dimming, not the box as well. A hovered label also
      hovers the control it labels, so the box lights up from anywhere on the
      row with the Checkbox's own hover rules.
    -->
    <Checkbox
      v-bind="$attrs"
      :id="controlId"
      :name="value === undefined ? undefined : group.name.value"
      :value="value"
      :model-value="state"
      :disabled="isDisabled"
      :required="required"
      :aria-labelledby="labelId"
      :aria-describedby="describedBy"
      class="disabled:opacity-100"
      @update:model-value="onUpdate"
    />
    <span class="flex min-w-0 flex-col gap-[2px] [overflow-wrap:anywhere]">
      <span
        :id="labelId"
        class="text-[length:var(--newt-font-size-sm)] font-[number:var(--newt-font-weight-medium)] leading-[20px] text-newt-text-primary"
      >
        <slot />
      </span>
      <span
        v-if="description"
        :id="descriptionId"
        class="text-[length:var(--newt-font-size-xs)] font-[number:var(--newt-font-weight-normal)] leading-[16px] text-newt-text-muted"
      >
        {{ description }}
      </span>
    </span>
  </label>
</template>
