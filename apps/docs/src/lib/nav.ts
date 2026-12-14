import { categories, COMPONENTS } from "./meta"

export interface NavItem {
  readonly href: string
  readonly label: string
  /** Machine routes and external links sit outside the previous/next walk. */
  readonly external?: boolean
  /**
   * The sidebar says something shorter than the page's own title. Blume labels
   * a page from its frontmatter unless told otherwise, so these are flagged.
   */
  readonly labelDiffers?: boolean
}

export interface NavGroup {
  readonly label: string
  readonly items: readonly NavItem[]
}

/*
 * The sidebar, in reading order: what you need to get a component on screen,
 * then the decisions behind the library, then every component grouped by category. `blume.config.ts` turns this into Blume's explicit
 * sidebar; the home page and the component index read it too.
 */
export const GUIDES: readonly NavGroup[] = [
  {
    label: "Get Started",
    items: [
      { href: "/docs", label: "Introduction" },
      { href: "/docs/installation", label: "Installation" },
      { href: "/docs/migration", label: "Migration" },
      { href: "/docs/create", label: "Presets" },
      { href: "/docs/typeset", label: "Typeset" },
      { href: "/docs/theming", label: "Theming" },
      { href: "/docs/dark-mode", label: "Dark mode" },
      { href: "/docs/rtl", label: "RTL" },
      { href: "/docs/translating-labels", label: "Translating labels" },
      { href: "/docs/cli", label: "CLI" },
      { href: "/docs/html-css", label: "HTML & CSS" },
      { href: "/docs/using-with-ai", label: "Using with AI" },
      { href: "/docs/mcp", label: "MCP server" },
      { href: "/docs/skills", label: "Skills" },
      /* The index Blume generates from `content/changelog`, not a page. */
      { href: "/changelog", label: "Changelog", external: true },
      { href: "/llms.txt", label: "llms.txt", external: true },
    ],
  },
  /*
   * Its own group rather than a line under Installation: it is not a way to
   * install newt/ui, it is what joins it to another library.
   */
  {
    label: "Nuxt UI",
    items: [
      { href: "/docs/nuxt-ui", label: "Theme", labelDiffers: true },
      {
        href: "/docs/nuxt-ui/customizing",
        label: "Customising",
        labelDiffers: true,
      },
    ],
  },
  {
    label: "Design",
    items: [
      { href: "/docs/design", label: "Design guide" },
      { href: "/docs/accessibility", label: "Accessibility" },
      { href: "/docs/trademark", label: "Trademark", labelDiffers: true },
      { href: "/docs/colors", label: "Colours and tokens" },
    ],
  },
  { label: "Forms", items: [{ href: "/docs/forms", label: "Forms" }] },
]

/*
 * One group per category, in order, so the sidebar and the
 * component pages agree about what follows what.
 */
export const NAV: readonly NavGroup[] = [
  ...GUIDES,
  ...categories.map((category) => ({
    label: category.label,
    items: COMPONENTS.filter(
      (component) => component.categorySlug === category.slug
    ).map((component) => ({
      href: `/docs/components/${component.name}`,
      label: component.title,
    })),
  })),
]
