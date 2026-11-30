<script setup lang="ts">
import { DirectionProvider } from "~~/registry/bases/newt/ui/direction"
import { Tabs, TabsList, TabsTrigger } from "~~/registry/bases/newt/ui/tabs"

/*
 * The provider also sets the direction of the primitives, so in this
 * right-to-left list ArrowLeft moves focus to the next tab.
 */
</script>

<template>
  <DirectionProvider dir="rtl">
    <Tabs default-value="one">
      <TabsList>
        <TabsTrigger value="one">الأول</TabsTrigger>
        <TabsTrigger value="two">الثاني</TabsTrigger>
        <TabsTrigger value="three">الثالث</TabsTrigger>
      </TabsList>
    </Tabs>
  </DirectionProvider>
</template>
