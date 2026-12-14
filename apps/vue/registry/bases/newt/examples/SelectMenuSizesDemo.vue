<script setup lang="ts">
import {
  SelectMenu,
  type SelectMenuOption,
} from "~~/registry/bases/newt/ui/select-menu"

const OPTIONS: SelectMenuOption[] = [
  { value: "auto", label: "Automatic" },
  { value: "720", label: "720p" },
  { value: "1080", label: "1080p" },
  { value: "source", label: "Source" },
]

/* `md` matches a 40px input or button; `sm` matches a 32px one. */
</script>

<template>
  <div class="flex w-full max-w-[400px] flex-col gap-[var(--newt-space-3)]">
    <SelectMenu :options="OPTIONS" default-value="auto" label="Resolution" />
    <SelectMenu
      size="sm"
      :options="OPTIONS"
      default-value="1080"
      label="Resolution, small"
    />
  </div>
</template>
