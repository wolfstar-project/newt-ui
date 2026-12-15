import { defineComponents } from "blume"

/*
 * What the content writes without importing, and the pieces of Blume's
 * chrome this site replaces.
 *
 * Every `mdx` entry is a name the content files use as a tag. The
 * component ones (`ComponentPreview`, `Installation`, `ElementApi`,
 * `TokensNote`) read the meta files, the demos and the elements' manifest; the
 * rest are the site's own primitives. `Callout` replaces Blume's with the one
 * the site always had.
 *
 * The `layout` slots put back the chrome the site had before the Lotus port:
 * its header (wordmark, primary links, search, the
 * theme toggle), its sidebar, its table of contents, its pager, the row
 * above the title (where the page is, its source and the copy-page menu), the
 * component changelog under the article, and its footer with the trademark
 * disclaimer. The breadcrumb trail it never had is emptied. Blume keeps the
 * document head, the grid, the drawer, search and every generated route.
 *
 * Blume reads this file statically, so every entry is a path string or an
 * object literal — never a value computed here.
 */
export default defineComponents({
  mdx: {
    Callout: "./src/components/mdx/Callout.astro",
    ComponentIndex: "./src/components/mdx/ComponentIndex.astro",
    ComponentPreview: "./src/components/mdx/ComponentPreview.astro",
    ElementApi: "./src/components/mdx/ElementApi.astro",
    FrameworkGrid: "./src/components/mdx/FrameworkGrid.astro",
    Installation: "./src/components/mdx/Installation.astro",
    PathTabs: "./src/components/mdx/PathTabs.astro",
    PmTabs: "./src/components/mdx/PmTabs.astro",
    TokenReference: "./src/components/mdx/TokenReference.astro",
    TokensNote: "./src/components/mdx/TokensNote.astro",
  },
  layout: {
    Breadcrumbs: "./src/components/layout/NoBreadcrumbs.astro",
    Footer: "./src/components/layout/Footer.astro",
    Header: "./src/components/layout/Header.astro",
    PageFooter: "./src/components/layout/PageFooter.astro",
    PageHeader: "./src/components/layout/PageHeader.astro",
    Pagination: "./src/components/layout/Pager.astro",
    Sidebar: "./src/components/layout/Sidebar.astro",
    TableOfContents: "./src/components/layout/Toc.astro",
  },
})
