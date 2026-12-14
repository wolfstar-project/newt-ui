<script setup lang="ts">
import { computed, ref } from "vue"
import {
  CheckboxGroup,
  CheckboxOption,
  type CheckboxOptionChecked,
} from "~~/registry/bases/newt/ui/checkbox-group"

const NOTIFICATIONS = [
  {
    value: "mentions",
    label: "Mentions",
    description: "When somebody names you or a role you hold.",
  },
  { value: "replies", label: "Replies" },
  { value: "events", label: "Event reminders" },
]

/*
 * The first row stands for the others. It is ticked when all of them are,
 * clear when none are, and indeterminate in between: it draws a dash and a
 * screen reader hears "mixed". A press on it ticks or clears them all.
 */
const chosen = ref<readonly string[]>(["mentions"])
const all = computed<CheckboxOptionChecked>(() =>
  chosen.value.length === NOTIFICATIONS.length
    ? true
    : chosen.value.length === 0
      ? false
      : "indeterminate"
)

function setAll(next: boolean) {
  chosen.value = next ? NOTIFICATIONS.map((each) => each.value) : []
}
</script>

<template>
  <CheckboxGroup
    v-model="chosen"
    class="w-full max-w-[360px]"
    label="Notify me about"
    name="notify"
  >
    <CheckboxOption :checked="all" @update:checked="setAll">
      All notifications
    </CheckboxOption>
    <CheckboxOption
      v-for="each in NOTIFICATIONS"
      :key="each.value"
      class="ps-[var(--newt-space-8)]"
      :value="each.value"
      :description="each.description"
    >
      {{ each.label }}
    </CheckboxOption>
  </CheckboxGroup>
</template>
