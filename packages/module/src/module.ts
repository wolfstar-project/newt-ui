import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  addPlugin,
  addTemplate,
  createResolver,
  defineNuxtModule,
} from "@nuxt/kit"
import type { NuxtModule } from "@nuxt/schema"

export interface ModuleOptions {
  /**
   * Load the `--newt-*` design tokens stylesheet. Set to `false` if your own
   * CSS already imports it. Defaults to `true`.
   */
  css?: boolean
  /**
   * Register every newt/ui element on the client. Set to `false` to import the
   * entries you use yourself. Defaults to `true`.
   */
  elements?: boolean
  /**
   * Restyle Nuxt UI's components from the tokens. Pair it with the `ui` object
   * from `@newtui/nuxt/nuxt-ui` in `app.config.ts`. Defaults to `false`.
   */
  nuxtUi?: boolean
}

// Annotated so the emitted declaration names `NuxtModule` instead of inlining
// a type from @nuxt/schema's internals.
const newtModule: NuxtModule<ModuleOptions> = defineNuxtModule<ModuleOptions>({
  meta: {
    name: "@newtui/nuxt",
    configKey: "newt",
    compatibility: {
      nuxt: ">=4.0.0",
    },
  },
  defaults: {
    css: true,
    elements: true,
    nuxtUi: false,
  },
  setup(options, nuxt) {
    const resolver = createResolver(import.meta.url)
    const require = createRequire(import.meta.url)

    // Vue must leave `<newt-*>` tags to the browser.
    const { compilerOptions } = nuxt.options.vue
    const isCustomElement = compilerOptions.isCustomElement
    compilerOptions.isCustomElement = (tag) =>
      tag.startsWith("newt-") || (isCustomElement?.(tag) ?? false)

    // Resolved from here: a project depends on this module, not on the package.
    if (options.css !== false) {
      const tokens = fileURLToPath(
        import.meta.resolve("@newtui/elements/tokens.css")
      )
      nuxt.options.css.unshift(tokens)
    }
    if (options.nuxtUi) {
      // After Nuxt UI's own stylesheet, whose variables it replaces.
      nuxt.options.css.push(resolver.resolve("./runtime/nuxt-ui.css"))
      // Tailwind does not read `node_modules`, where the theme's classes are.
      // Nuxt UI makes it read `.nuxt/ui/`, so a copy of the theme goes there.
      addTemplate({
        filename: "ui/newt.ts",
        write: true,
        getContents: async () =>
          readFile(await resolver.resolvePath("./runtime/nuxt-ui"), "utf8"),
      })
    }
    if (options.elements !== false) {
      addPlugin({
        src: resolver.resolve("./runtime/plugin"),
        mode: "client",
      })
    }

    // Prop types for templates.
    const types = path.join(
      path.dirname(require.resolve("@newtui/vue-types/package.json")),
      "index.d.ts"
    )
    nuxt.hook("prepare:types", ({ references }) => {
      references.push({ path: types })
    })

    nuxt.options.build.transpile.push(resolver.resolve("./runtime"))
  },
})

export default newtModule
