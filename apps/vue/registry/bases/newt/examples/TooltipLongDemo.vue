<script setup lang="ts">
import { Button } from "~~/registry/bases/newt/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "~~/registry/bases/newt/ui/tooltip"

/* A label longer than 200px wraps onto more lines, centred. */
</script>

<template>
  <Tooltip>
    <TooltipTrigger as-child>
      <Button variant="secondary"> Slow mode </Button>
    </TooltipTrigger>
    <TooltipContent>
      Members can send one message every 30 seconds. Moderators are not limited.
    </TooltipContent>
  </Tooltip>
</template>
