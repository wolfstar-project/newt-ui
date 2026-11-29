<script setup lang="ts">
import { Button } from "~~/registry/bases/newt/ui/button"
</script>

<template>
  <!-- `full-width` fills the container, here a narrow form column. -->
  <div class="flex w-full max-w-[320px] flex-col gap-2">
    <Button full-width>Continue</Button>
    <Button variant="secondary" full-width>Back</Button>
  </div>
</template>
