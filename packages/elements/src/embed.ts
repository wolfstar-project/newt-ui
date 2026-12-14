import { html, nothing } from "lit"

import { defineStatic } from "./static"

import css from "../../cli/registry/html/components/embed.css?raw"

/**
 * A rich embed. `color` paints the bar; fields are `<newt-embed-field>`
 * children in the `fields` slot, and the default slot is the description.
 */
export const NewtEmbed = defineStatic({
  tag: "newt-embed",
  css: [
    css,
    ".newt-embed__title a{color:var(--newt-text-link);text-decoration:none}.newt-embed__title a:hover{text-decoration:underline}",
  ],
  display: "block",
  properties: {
    color: {},
    author: {},
    authorIcon: { attribute: "author-icon" },
    eyebrow: {},
    heading: {},
    href: {},
    footer: {},
    footerIcon: { attribute: "footer-icon" },
    timestamp: {},
  },
  render: (el) =>
    html`<div
      part="embed"
      class="newt-embed"
      style=${el.color ? `--newt-embed-color: ${el.color}` : nothing}
    >
      <div part="body" class="newt-embed__body">
        ${
          el.author
            ? html`<div part="author" class="newt-embed__author">
                ${
                  el.authorIcon
                    ? html`<img
                        class="newt-embed__author-icon"
                        src=${el.authorIcon}
                        alt=""
                      />`
                    : nothing
                }<span class="newt-embed__author-name">${el.author}</span>
              </div>`
            : nothing
        }
        ${
          el.eyebrow
            ? html`<div part="eyebrow" class="newt-embed__eyebrow">
                ${el.eyebrow}
              </div>`
            : nothing
        }
        ${
          el.heading
            ? html`<div part="title" class="newt-embed__title">
                ${el.href ? html`<a href=${el.href}>${el.heading}</a>` : el.heading}
              </div>`
            : nothing
        }
        <div part="description" class="newt-embed__description" data-slot>
          <slot></slot>
        </div>
        <div part="fields" class="newt-embed__fields" data-slot>
          <slot name="fields"></slot>
        </div>
        ${
          el.footer || el.timestamp
            ? html`<div part="footer" class="newt-embed__footer">
                ${
                  el.footerIcon
                    ? html`<img
                        class="newt-embed__footer-icon"
                        src=${el.footerIcon}
                        alt=""
                      />`
                    : nothing
                }<span
                  >${el.footer}${
                    el.footer && el.timestamp
                      ? html`<span
                          class="newt-embed__footer-separator"
                          aria-hidden="true"
                        >
                          •
                        </span>`
                      : nothing
                  }${
                    el.timestamp
                      ? html`<time datetime=${el.timestamp}
                          >${el.timestamp}</time
                        >`
                      : nothing
                  }</span
                >
              </div>`
            : nothing
        }
      </div>
    </div>`,
})

/** `<newt-embed-field name="Field">Value</newt-embed-field>` */
export const NewtEmbedField = defineStatic({
  tag: "newt-embed-field",
  css: [css],
  display: "block",
  properties: { name: {} },
  render: (el) =>
    html`<div class="newt-embed__field-name" part="name">${el.name}</div>
      <div class="newt-embed__field-value" part="value"><slot></slot></div>`,
})
