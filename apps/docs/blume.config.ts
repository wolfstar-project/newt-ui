import { readFileSync } from "node:fs"
import { resolve } from "node:path"

import { defineConfig } from "blume"
import type { ComponentMarkdown } from "blume"
import { z } from "zod"

import { INSTALL_TARGETS } from "./src/lib/install-targets"
import { categories, COMPONENTS, findComponent } from "./src/lib/meta"
import { NAV, type NavGroup, type NavItem } from "./src/lib/nav"
import { SITE } from "./src/lib/site"
import { newtTokens, newtTokensLight } from "./src/lib/tokens"

/*
 * The docs site, on Blume.
 *
 * Content lives under `content/`: `content/docs/**` is the documentation, which
 * is why every route starts with `/docs`, and `content/changelog/**` holds the
 * release notes Blume collects into `/changelog`. The pages that are not
 * documents — the home page, the block gallery, the two builders — are Astro
 * routes under `pages/`, and the component MDX tags the content writes
 * without importing are registered in `components.ts`.
 *
 * This file is loaded twice per run, once by the CLI and once by the generated
 * Astro config, so everything in it is a pure read of the files.
 */

/* ------------------------------------------------------------------ *
 * The sidebar
 *
 * `NAV` is already the thirteen groups in reading order — the guides, then one
 * group per registry category — so this only translates its shape. Blume
 * labels a bare route from the page's own title; the three entries whose
 * label deliberately differs ("Overview" for the forms index, say) are written
 * as `root` items, which keep the label and still count as that page for the
 * previous/next walk. Links out of the content tree — the generated changelog
 * index and `llms.txt` — are `href` items.
 * ------------------------------------------------------------------ */
function sidebarItem(item: NavItem) {
  if (item.external === true) return { label: item.label, href: item.href }
  if (item.labelDiffers === true) return { label: item.label, root: item.href }
  return item.href
}

function sidebarGroup(group: NavGroup) {
  return { label: group.label, items: group.items.map(sidebarItem) }
}

/* ------------------------------------------------------------------ *
 * Markdown for agents
 *
 * The component tags are expanded here into what they render, so a page's
 * `.md` twin, `llms-full.txt` and the copy-page action state the install
 * command and the markup rather than leaving a tag nobody can resolve.
 *
 * Blume hands a serialiser the tag's attributes as literal data, so each one
 * parses what it needs at that boundary and leaves the tag alone (`null`)
 * when the attributes are not what the component documents.
 * ------------------------------------------------------------------ */
const NamedProps = z.object({ name: z.string() })

/** The attributes Blume recovers from a tag, as literal data. */
type TagProps = Parameters<ComponentMarkdown>[0]["props"]

/** The component a `name="…"` attribute points at, if it points at one. */
function namedComponent(props: TagProps) {
  const parsed = NamedProps.safeParse(props)
  return parsed.success ? findComponent(parsed.data.name) : undefined
}

const demoOf = (name: string) =>
  readFileSync(resolve(process.cwd(), `demos/${name}.html`), "utf8").trim()

const componentPreview: ComponentMarkdown = ({ props }) => {
  const meta = namedComponent(props)
  if (meta === undefined) return null
  return `\`\`\`html\n${demoOf(meta.name)}\n\`\`\``
}

const installation: ComponentMarkdown = ({ props }) => {
  const meta = namedComponent(props)
  if (meta === undefined) return null
  return `\`\`\`bash\nnpm install @newtui/elements\n\`\`\`\n\nImport \`@newtui/elements/tokens.css\` and the entry of each element you use.`
}

const elementApi: ComponentMarkdown = ({ props }) => {
  const meta = namedComponent(props)
  if (meta === undefined) return null
  return `_Attributes, events, slots and CSS parts: see the page, or \`custom-elements.json\` in \`@newtui/elements\`._`
}

const tokensNote: ComponentMarkdown = ({ props }) => {
  const meta = namedComponent(props)
  if (meta === undefined) return null
  return `${meta.title} reads its colours, radii and motion from the \`--newt-*\` tokens. Override a token rather than editing the component.`
}

const PmTabsProps = z.union([
  z.object({ cmd: z.string() }),
  z.object({ install: z.string() }),
])

const pmTabs: ComponentMarkdown = ({ props }) => {
  const parsed = PmTabsProps.safeParse(props)
  if (!parsed.success) return null
  const line =
    "cmd" in parsed.data
      ? `npx ${parsed.data.cmd}`
      : `npm install ${parsed.data.install}`
  return `\`\`\`bash\n${line}\n\`\`\``
}

const frameworkGrid: ComponentMarkdown = () =>
  INSTALL_TARGETS.map(
    (target) => `- [${target.title}](${target.href}): ${target.note}`
  ).join("\n")

/** The rows every component page writes into `<PropsTable rows={[…]}>`. */
const cell = (value: string): string => value.replaceAll("|", "\\|")

const tokenReference: ComponentMarkdown = () => {
  const light: Record<string, string> = newtTokensLight
  return [
    "| Token | Dark | Light |",
    "| --- | --- | --- |",
    ...Object.entries(newtTokens).map(
      ([name, dark]) =>
        `| \`--${name}\` | \`${cell(dark)}\` | \`${cell(light[name] ?? dark)}\` |`
    ),
  ].join("\n")
}

const componentIndex: ComponentMarkdown = () =>
  categories
    .map((category) => {
      const items = COMPONENTS.filter(
        (component) => component.categorySlug === category.slug
      )
      if (items.length === 0) return ""
      return [
        `## ${category.label}`,
        "",
        ...items.map(
          (component) =>
            `- [${component.title}](/docs/components/${component.name}): ${component.description}`
        ),
      ].join("\n")
    })
    .filter(Boolean)
    .join("\n\n")

export default defineConfig({
  title: SITE.name,
  description: SITE.tagline,
  /* Four strokes and a bar, drawn in `currentColor` so it follows the theme. */
  logo: { image: "/logo.svg", text: SITE.name },

  content: { root: "content" },

  github: { owner: "wolfstar-project", repo: "newt-ui", dir: "apps/docs" },

  theme: {
    /* `--newt-brand`; legible on both palettes, so both modes use it. */
    accent: "#5865f2",
    radius: "md",
    /* The dark surface the site opens on; the header toggle offers light. */
    mode: "dark",
    fonts: { display: "inter", body: "inter", mono: "jetbrains-mono" },
  },

  navigation: {
    actions: SITE.nav.map((item) => ({ label: item.label, href: item.href })),
    sidebar: NAV.map(sidebarGroup),
  },

  footer: {
    links: [{ label: "Trademark notice", href: SITE.disclaimer }],
  },

  changelog: {
    title: "Changelog",
    description:
      "What shipped, when, and what it changes for a project that already has newt/ui installed.",
  },

  /* No analytics adapter is configured, so a rating would be recorded nowhere. */
  feedback: false,

  agents: {
    /*
     * The llms.txt "details" block: what an agent should know before the page
     * list — what the package is and the trademark framing every description
     * of this project carries.
     */
    llmsTxt: {
      details: [
        "Custom Elements (`@newtui/elements`) built on the `--newt-*` design token layer, usable from any framework. Types for React, Vue and Svelte are in `@newtui/react-types`, `@newtui/vue-types` and `@newtui/svelte-types`.",
        `${SITE.name} is Discord-inspired and independent: not affiliated with, endorsed by, or sponsored by Discord Inc. See the trademark notice at ${SITE.disclaimer}.`,
      ].join("\n\n"),
    },
    markdownComponents: {
      ComponentIndex: componentIndex,
      ComponentPreview: componentPreview,
      ElementApi: elementApi,
      FrameworkGrid: frameworkGrid,
      Installation: installation,
      PmTabs: pmTabs,
      TokenReference: tokenReference,
      TokensNote: tokensNote,
    },
  },

  seo: {
    og: {
      logo: "/logo.svg",
      /*
       * The `--newt-*` dark palette, spelled out: the card has no cascade.
       * The border token is translucent, so this is it laid over bg-base.
       */
      palette: {
        accent: "#5865f2",
        background: "#2c2d32",
        foreground: "#ffffff",
        muted: "#abacb2",
        border: "#414248",
      },
      titles: {
        "/blocks": "Blocks",
        "/create": "newt/create",
        "/typeset": "Typeset",
        "/typeset/preview": "Typeset preview",
      },
    },
  },

  /*
   * Two routes moved: the token reference is a documentation page now, and the
   * changelog is the index Blume generates from the typed entries.
   */
  redirects: [
    { from: "/colors", to: "/docs/colors" },
    { from: "/docs/changelog", to: "/changelog" },
    /* Pages of the copy-paste releases, folded into the ones that replace them. */
    { from: "/docs/directory", to: "/docs/migration" },
    { from: "/docs/components-json", to: "/docs/migration" },
    { from: "/docs/shadcn", to: "/docs/migration" },
    { from: "/docs/javascript", to: "/docs/installation" },
    { from: "/docs/registry", to: "/docs/migration" },
    ...INSTALL_TARGETS.filter((target) => target.id !== "html").map(
      (target) => ({
        from: `/docs/installation/${target.id === "vite-react" ? "vite" : target.id}`,
        to: target.href,
      })
    ),
    ...["react-hook-form", "tanstack-form", "vee-validate"].map((page) => ({
      from: `/docs/forms/${page}`,
      to: "/docs/forms",
    })),
    {
      from: "/docs/changelog/2026-08-components-rework",
      to: "/changelog/2026-08-components-rework",
    },
    {
      from: "/docs/changelog/2026-08-npm-oidc",
      to: "/changelog/2026-08-npm-oidc",
    },
  ],

  deployment: { site: SITE.url },
})
