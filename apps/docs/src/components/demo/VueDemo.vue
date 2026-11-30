<script lang="ts">
/*
 * Astro mounts every island as its own Vue app, and `useId` counts per app.
 * Two demos on one page would hand out the same ids, so a list in the second
 * demo would take its name from a heading in the first. Each island gets its
 * own prefix instead.
 */
let islands = 0
</script>

<script setup lang="ts">
import { useStore } from "@nanostores/vue"
import { ConfigProvider } from "reka-ui"
import {
  computed,
  defineAsyncComponent,
  getCurrentInstance,
  ref,
  useTemplateRef,
  watchEffect,
  type Component,
} from "vue"

import { watchDemoDirection, type DemoDirection } from "@/lib/demo-direction"
import { vueDemos } from "@/lib/registry-client"
import { $framework } from "@/stores/framework"

/*
 * The Vue half of a preview. It mounts alongside the React island and stays
 * empty until the reader switches framework, so neither runtime is loaded for
 * a framework nobody asked about.
 */
const props = defineProps<{ demo: string }>()

const config = getCurrentInstance()?.appContext.config
if (config !== undefined) {
  islands += 1
  config.idPrefix = `newt-demo-${islands}`
}

const framework = useStore($framework)

const demo = computed<Component | undefined>(() => {
  const load = vueDemos.get(props.demo)
  return load === undefined ? undefined : defineAsyncComponent(load)
})

/*
 * Reka primitives take their direction from `ConfigProvider`, not from the
 * `dir` the preview's RTL toggle sets, so the demo follows its frame through
 * one. The wrapper is `display: contents`, so the demo's elements stay the
 * frame's flex items.
 */
const anchor = useTemplateRef<HTMLElement>("anchor")
const direction = ref<DemoDirection>("ltr")

watchEffect((onCleanup) => {
  if (anchor.value === null) return
  onCleanup(
    watchDemoDirection(anchor.value, (next) => {
      direction.value = next
    })
  )
})
</script>

<template>
  <div v-if="framework === 'vue'" ref="anchor" style="display: contents">
    <ConfigProvider :dir="direction">
      <component :is="demo" v-if="demo" />
      <p v-else class="demo-error">No Vue demo named {{ props.demo }}.</p>
    </ConfigProvider>
  </div>
</template>
