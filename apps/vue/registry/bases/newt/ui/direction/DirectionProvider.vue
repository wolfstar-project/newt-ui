<script setup lang="ts">
import { ConfigProvider, injectConfigProviderContext } from "reka-ui"
import { provide, toRef } from "vue"

import { DIRECTION_KEY, type Direction } from "./useDirection"

/*
 * Every component is written with logical properties, so a right-to-left tree
 * needs no per-component override — only a `dir` attribute somewhere above it.
 * This is that attribute, plus the injection a component reads when it has to
 * make a decision the CSS cannot: which arrow key advances a list. Reka
 * primitives read their direction from `ConfigProvider`, not from `dir`, so
 * this sets that provider too.
 *
 * A `ConfigProvider` does not inherit from the one above it: a prop it is not
 * given falls back to its default. So the settings of an outer provider, such
 * as the locale and id generator Nuxt UI's `UApp` sets, are passed on, and
 * only `dir` changes. With no outer provider, Reka's defaults apply.
 */
const props = defineProps<{ dir: Direction }>()
/*
 * `ConfigProvider` is the root and renders only its slot, so attributes such
 * as `class` would be dropped there. They go on the `div` instead, as in React.
 */
defineOptions({ inheritAttrs: false })

const parent = injectConfigProviderContext(null)

provide(DIRECTION_KEY, toRef(props, "dir"))
</script>

<template>
  <ConfigProvider
    :dir="props.dir"
    :locale="parent?.locale?.value"
    :scroll-body="parent?.scrollBody?.value"
    :nonce="parent?.nonce?.value"
    :teleport-to="parent?.teleportTo?.value"
    :use-id="parent?.useId"
  >
    <div v-bind="$attrs" :dir="props.dir">
      <slot />
    </div>
  </ConfigProvider>
</template>
