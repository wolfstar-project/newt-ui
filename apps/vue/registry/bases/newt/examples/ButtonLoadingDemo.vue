<script setup lang="ts">
import { ref, watchEffect } from "vue"
import { Button } from "~~/registry/bases/newt/ui/button"

/*
 * The first button loads for two seconds after a click. While it loads it
 * keeps its width and its focus, and a second click does nothing.
 */
const saving = ref(false)

watchEffect((onCleanup) => {
  if (!saving.value) return
  const timer = window.setTimeout(() => (saving.value = false), 2000)
  onCleanup(() => window.clearTimeout(timer))
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button :loading="saving" @click="saving = true">Save changes</Button>
    <Button variant="secondary" loading>Loading</Button>
    <Button variant="danger" size="sm" loading>Delete</Button>
  </div>
</template>
