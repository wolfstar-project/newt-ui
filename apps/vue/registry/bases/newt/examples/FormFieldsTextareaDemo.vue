<script setup lang="ts">
import { ref } from "vue"
import {
  Field,
  FieldHelp,
  Label,
  Textarea,
} from "~~/registry/bases/newt/ui/form-fields"

const LIMIT = 120

const topic = ref("Patch notes, release dates and nothing else.")
</script>

<template>
  <Field class="w-full max-w-sm">
    <Label>Channel topic</Label>
    <Textarea
      v-model="topic"
      rows="3"
      :maxlength="LIMIT"
      placeholder="Let everyone know what this channel is for"
    />
    <FieldHelp>{{ topic.length }} of {{ LIMIT }} characters</FieldHelp>
  </Field>
</template>
