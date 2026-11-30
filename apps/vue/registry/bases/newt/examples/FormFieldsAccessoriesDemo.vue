<script setup lang="ts">
import { ref } from "vue"
import {
  Field,
  FieldHelp,
  Input,
  Label,
} from "~~/registry/bases/newt/ui/form-fields"

/*
 * The `leading` and `trailing` slots sit in square slots inside the box.
 * They are decoration: the input keeps its own label, so the slots carry no
 * name.
 */
const slowmode = ref(30)
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-6">
    <Field>
      <Label>Search members</Label>
      <Input type="search" placeholder="Username">
        <template #leading>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            width="16"
            height="16"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          >
            <circle cx="9" cy="9" r="5.5" />
            <path d="m13 13 4 4" />
          </svg>
        </template>
      </Input>
    </Field>
    <Field>
      <Label>Slowmode</Label>
      <Input v-model="slowmode" type="number" min="0">
        <template #trailing>
          <span aria-hidden="true">s</span>
        </template>
      </Input>
      <FieldHelp>Seconds between two messages from one member.</FieldHelp>
    </Field>
  </div>
</template>
