<script setup lang="ts">
import { ref } from "vue"
import {
  Field,
  FieldHelp,
  Input,
  Label,
  Switch,
} from "~~/registry/bases/newt/ui/form-fields"

/*
 * Inside a `Field`, the label, the input and the help line share ids: the
 * label points at the input, and the input is described by the help line.
 */
const value = ref("")
const enabled = ref(false)
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-6">
    <Field>
      <Label>Label</Label>
      <Input v-model="value" placeholder="Placeholder" />
      <FieldHelp>Helper text</FieldHelp>
    </Field>

    <div class="flex items-center justify-between text-newt-text-primary">
      <span>Toggle label</span>
      <Switch v-model="enabled" aria-label="Toggle label" />
    </div>
  </div>
</template>
