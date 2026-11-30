<script setup lang="ts">
import { Button } from "~~/registry/bases/newt/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~~/registry/bases/newt/ui/tooltip"

const sides = [
  { side: "top", label: "Top", text: "Above the trigger" },
  { side: "right", label: "Right", text: "To the right" },
  { side: "bottom", label: "Bottom", text: "Below the trigger" },
  { side: "left", label: "Left", text: "To the left" },
] as const

/*
 * The label opens above its trigger by default. `side` picks another edge.
 * Reka flips it by itself when there is no room on the chosen side, and the
 * arrow follows to the side it lands on.
 */
</script>

<template>
  <div class="flex flex-wrap gap-[var(--newt-space-2)]">
    <Tooltip v-for="item in sides" :key="item.side">
      <TooltipTrigger as-child>
        <Button variant="secondary">{{ item.label }}</Button>
      </TooltipTrigger>
      <TooltipContent :side="item.side">{{ item.text }}</TooltipContent>
    </Tooltip>
  </div>
</template>
