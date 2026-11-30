<script setup lang="ts">
import { TabsContent, type TabsContentProps } from "reka-ui"
import type { HTMLAttributes } from "vue"

import { cn } from "@/lib/utils"

const { class: className, ...delegated } = defineProps<
  TabsContentProps & { class?: HTMLAttributes["class"] }
>()
</script>

<template>
  <TabsContent
    v-bind="delegated"
    :class="
      cn(
        'mt-[var(--newt-space-4)] rounded-[var(--newt-radius-sm)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring',
        className
      )
    "
  >
    <slot />
  </TabsContent>
</template>
