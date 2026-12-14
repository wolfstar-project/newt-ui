export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  future: { compatibilityVersion: 4 },
  modules: ["@newtui/nuxt"],
  css: ["~/assets/css/main.css"],
  typescript: { strict: true },
  app: {
    head: {
      title: "newt/ui — Nuxt template",
      htmlAttrs: { lang: "en" },
    },
  },
})
