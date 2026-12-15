import { html } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/pagination.css?raw"

/** The first, the last, the current page and its neighbours; 0 is a gap. */
export function pageList(page: number, total: number) {
  const shown = [1, page - 1, page, page + 1, total].filter(
    (n) => n >= 1 && n <= total
  )
  const pages = [...new Set(shown)].toSorted((a, b) => a - b)
  return pages.flatMap((n, index) => {
    const previous = pages[index - 1] ?? 0
    if (n - previous === 2) return [n - 1, n]
    return n - previous > 2 ? [0, n] : [n]
  })
}

/** `<newt-pagination page="3" total="12">`. Fires `page` when one is picked. */
export const NewtPagination = defineStatic({
  tag: "newt-pagination",
  css: [css],
  display: "block",
  properties: { page: { type: Number }, total: { type: Number }, label: {} },
  events: ["page"],
  render: (el) => {
    const total = Math.max(1, el.total ?? 1)
    const page = Math.min(total, Math.max(1, el.page ?? 1))
    const go = (next: number) => {
      el.page = next
      fire(el, "page", { page: next })
    }
    const arrow = (next: number, label: string, glyph: string) =>
      html`<button
        class="newt-pagination__btn"
        type="button"
        aria-label=${label}
        ?disabled=${next < 1 || next > total}
        @click=${() => go(next)}
      >
        ${glyph}
      </button>`
    return html`<div
      part="pagination"
      class="newt-pagination"
      role="navigation"
      aria-label=${el.label ?? "Pagination"}
    >
      ${arrow(page - 1, "Previous page", "‹")}
      ${pageList(page, total).map((n) =>
        n === 0
          ? html`<span class="newt-pagination__ellipsis">…</span>`
          : html`<button
              class="newt-pagination__btn${n === page ? " newt-pagination__btn--active" : ""}"
              type="button"
              aria-current=${n === page ? "page" : "false"}
              @click=${() => go(n)}
            >
              ${n}
            </button>`
      )}
      ${arrow(page + 1, "Next page", "›")}
    </div>`
  },
})

/** The divider that holds a "Load more" button, given as content. */
export const NewtLoadMore = defineStatic({
  tag: "newt-load-more",
  css: [css],
  display: "block",
  render: () => html`<div class="newt-load-more"><slot></slot></div>`,
})
