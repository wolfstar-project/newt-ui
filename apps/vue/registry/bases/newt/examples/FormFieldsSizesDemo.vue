<script setup lang="ts">
import { ref } from "vue"
import {
  Field,
  Input,
  Label,
  Select,
} from "~~/registry/bases/newt/ui/form-fields"

/* `md` is 40px tall, the height of a medium button; `sm` is 32px. */
const notify = ref("all")
</script>

<template>
  <div class="flex w-full max-w-sm flex-col gap-6">
    <Field>
      <Label>Medium</Label>
      <Input placeholder="40px tall" />
    </Field>
    <Field>
      <Label>Small</Label>
      <Input size="sm" placeholder="32px tall" />
    </Field>
    <Field>
      <Label>Small select</Label>
      <Select v-model="notify" size="sm">
        <option value="all">All messages</option>
        <option value="mentions">Only mentions</option>
        <option value="none">Nothing</option>
      </Select>
    </Field>
  </div>
</template>
