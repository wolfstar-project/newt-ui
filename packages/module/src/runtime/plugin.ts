import { defineNuxtPlugin } from "nuxt/app"

/*
 * The elements are registered once the page has hydrated: an element that
 * upgrades earlier may set attributes on itself, which Vue would then report
 * as a mismatch with the server's markup.
 */
export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.hook("app:suspense:resolve", async () => {
    await import("@newtui/elements")
  })
})
