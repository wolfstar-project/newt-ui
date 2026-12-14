<script setup lang="ts">
import { computed, ref } from "vue"
import {
  Field,
  FieldHelp,
  Input,
  Label,
} from "~~/registry/bases/newt/ui/form-fields"

/*
 * `invalid` is said once, on the field: the input inside reads it for its
 * edge and `aria-invalid`, and lists the error line in `aria-describedby`.
 * The error line is announced when it appears.
 */
const name = ref("Game Night!")
const invalid = computed(() => !/^[a-z0-9-]+$/.test(name.value))
</script>

<template>
  <Field :invalid="invalid" class="w-full max-w-sm">
    <Label>Channel name</Label>
    <Input v-model="name" />
    <FieldHelp v-if="invalid" variant="error">
      Use lowercase letters, numbers and hyphens only.
    </FieldHelp>
    <FieldHelp v-else>Members will see #{{ name }}.</FieldHelp>
  </Field>
</template>
