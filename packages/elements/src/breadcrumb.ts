import { html, nothing } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/breadcrumb.css?raw"

const item = rewrite(css, [
  [
    ".newt-breadcrumb__item + .newt-breadcrumb__item::before",
    ":host(:not(:first-of-type)) .newt-breadcrumb__item::before",
  ],
])

export const NewtBreadcrumb = defineStatic({
  tag: "newt-breadcrumb",
  css: [css],
  display: "block",
  properties: { label: {} },
  render: (el) =>
    html`<nav
      part="nav"
      class="newt-breadcrumb"
      aria-label=${el.label ?? "Breadcrumb"}
    >
      <div class="newt-breadcrumb__list" role="list"><slot></slot></div>
    </nav>`,
})

/** A link with `href`; `current` marks the page you are on. */
export const NewtBreadcrumbItem = defineStatic({
  tag: "newt-breadcrumb-item",
  css: [item],
  display: "flex",
  role: "listitem",
  properties: { href: {}, current: { type: Boolean } },
  render: (el) =>
    html`<div part="item" class="newt-breadcrumb__item">
      ${
        el.current || !el.href
          ? html`<span
              class="newt-breadcrumb__current"
              aria-current=${el.current ? "page" : nothing}
              ><slot></slot
            ></span>`
          : html`<a class="newt-breadcrumb__link" href=${el.href}
              ><slot></slot
            ></a>`
      }
    </div>`,
})
