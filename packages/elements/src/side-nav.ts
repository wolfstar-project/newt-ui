import { html, nothing } from "lit"

import { defineStatic, rewrite } from "./static"

import css from "../../cli/registry/html/components/side-nav.css?raw"

const nav = rewrite(css, [
  [
    ".newt-side-nav__group + .newt-side-nav__group",
    ":host(:not(:first-of-type)) .newt-side-nav__group",
  ],
])

export const NewtSideNav = defineStatic({
  tag: "newt-side-nav",
  css: [nav],
  display: "block",
  properties: { label: {} },
  render: (el) =>
    html`<nav
      part="nav"
      class="newt-side-nav"
      aria-label=${el.label ?? nothing}
    >
      <slot></slot>
    </nav>`,
})

export const NewtSideNavGroup = defineStatic({
  tag: "newt-side-nav-group",
  css: [nav],
  display: "block",
  properties: { heading: {} },
  render: (el) =>
    html`<div part="group" class="newt-side-nav__group">
      ${
        el.heading
          ? html`<div class="newt-side-nav__heading" id="heading">
              ${el.heading}
            </div>`
          : nothing
      }
      <div
        class="newt-side-nav__list"
        role="list"
        aria-labelledby=${el.heading ? "heading" : nothing}
      >
        <slot></slot>
      </div>
    </div>`,
})

/** A link with `href`, otherwise a button; `current` marks the open page. */
export const NewtSideNavItem = defineStatic({
  tag: "newt-side-nav-item",
  css: [nav],
  display: "block",
  role: "listitem",
  properties: {
    href: {},
    badge: {},
    current: { type: Boolean },
    danger: { type: Boolean },
  },
  render: (el) => {
    const classes = `newt-side-nav__item${el.danger ? " newt-side-nav__item--danger" : ""}`
    const content = html`<slot></slot>${
        el.badge
          ? html`<span class="newt-side-nav__badge">${el.badge}</span>`
          : nothing
      }`
    return el.href
      ? html`<a
          part="item"
          class=${classes}
          href=${el.href}
          aria-current=${el.current ? "page" : nothing}
          >${content}</a
        >`
      : html`<button
          part="item"
          type="button"
          class=${classes}
          style="inline-size: 100%"
          aria-current=${el.current ? "page" : nothing}
        >
          ${content}
        </button>`
  },
})
