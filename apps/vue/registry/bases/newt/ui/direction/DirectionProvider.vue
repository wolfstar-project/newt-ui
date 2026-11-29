<script setup lang="ts">
import { ConfigProvider } from "reka-ui"
import { provide, toRef } from "vue"

import { DIRECTION_KEY, type Direction } from "./useDirection"

/*
 * Every component is written with logical properties, so a right-to-left tree
 * needs no per-component override — only a `dir` attribute somewhere above it.
 * This is that attribute, plus the injection a component reads when it has to
 * make a decision the CSS cannot: which arrow key advances a list. Reka
 * primitives read their direction from `ConfigProvider`, not from `dir`, so
 * this sets that provider too.
 */
const props = defineProps<{ dir: Direction }>()

provide(DIRECTION_KEY, toRef(props, "dir"))
</script>

<template>
  <ConfigProvider :dir="props.dir">
    <div :dir="props.dir">
      <slot />
    </div>
  </ConfigProvider>
</template>
