<script setup lang="ts">
import { ref } from "vue"
import { Field, FieldHelp, Label } from "~~/registry/bases/newt/ui/form-fields"
import {
  SelectMenu,
  type SelectMenuOption,
} from "~~/registry/bases/newt/ui/select-menu"

const OPTIONS: SelectMenuOption[] = [
  { value: "eu", label: "Europe" },
  { value: "us-east", label: "US East" },
  { value: "us-west", label: "US West" },
  { value: "asia", label: "Asia Pacific" },
]

/*
 * Inside a field, the menu reads `invalid` from it: the trigger takes the
 * danger edge and `aria-invalid`, and lists the error line in
 * `aria-describedby`. Picking a region clears the error.
 */
const region = ref<string>()
</script>

<template>
  <Field :invalid="region === undefined" class="w-full max-w-[400px]">
    <Label>Voice region</Label>
    <SelectMenu
      v-model="region"
      :options="OPTIONS"
      label="Voice region"
      placeholder="Choose a voice region"
    />
    <FieldHelp v-if="region === undefined" variant="error">
      Pick a voice region to save.
    </FieldHelp>
    <FieldHelp v-else>Members join voice through this region.</FieldHelp>
  </Field>
</template>
