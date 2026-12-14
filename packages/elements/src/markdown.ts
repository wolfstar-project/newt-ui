import { css as litCss, html, nothing } from "lit"
import type { TemplateResult } from "lit"

import "./button"
import "./code-block"
import "./custom-emoji"
import "./inline-code"
import { NewtElement, define } from "./base"
import { isEmojiOnly, parseMarkdown } from "./markdown-syntax"
import "./mention"
import "./modal"
import "./spoiler"
import "./timestamp"
import type {
  MarkdownBlock,
  MarkdownInline,
  MarkdownList,
  MarkdownMentionKind,
} from "./markdown-syntax"
import { fire } from "./static"

export interface MentionTarget {
  name: string
  color?: string
  avatar?: string
}

export interface MarkdownLabels {
  unknownUser: string
  unknownRole: string
  unknownChannel: string
  linkWarningTitle: string
  linkWarningBody: string
  linkWarningCancel: string
  linkWarningConfirm: string
  spoiler: string
}

const LABELS: MarkdownLabels = {
  unknownUser: "unknown-user",
  unknownRole: "unknown-role",
  unknownChannel: "unknown-channel",
  linkWarningTitle: "Leaving this page",
  linkWarningBody: "This link's text does not show where it goes. It opens:",
  linkWarningCancel: "Go back",
  linkWarningConfirm: "Visit site",
  spoiler: "Spoiler, click to reveal",
}

const PREFIX = { user: "@", role: "@", channel: "#" } as const

const styles = litCss`
  :host {
    display: block;
    min-width: 0;
    overflow-wrap: anywhere;
    font-family: var(--newt-font-sans);
    color: var(--newt-text-message);
  }
  :host([hidden]) { display: none; }
  /* Only the message text keeps its spacing, not the template's. */
  .text { white-space: pre-wrap; }
  p { margin: 0; }
  .jumbo { font-size: 3rem; line-height: 1.25; }
  h1, h2, h3, h4, h5, h6 {
    margin: 8px 0 4px;
    line-height: 1.375;
    font-weight: 700;
    color: var(--newt-text-primary);
  }
  :is(h1, h2, h3, h4, h5, h6):first-child { margin-top: 0; }
  .level-1 { font-size: 1.5rem; }
  .level-2 { font-size: 1.25rem; }
  .level-3 { font-size: 1rem; }
  .subtext {
    font-size: 13px;
    line-height: 1.3;
    color: var(--newt-text-muted);
  }
  blockquote {
    margin: 2px 0;
    padding-inline-start: 12px;
    border-inline-start: 4px solid var(--newt-border);
  }
  ul, ol { margin: 4px 0 0; padding-inline-start: 16px; }
  li { margin-bottom: 4px; }
  ul ul { list-style: circle; }
  ul ul ul { list-style: square; }
  a { color: var(--newt-text-link); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .underline { text-decoration: underline; }
  newt-code-block { margin: 6px 0; }
  .address {
    margin-top: 8px;
    padding: 8px;
    border-radius: var(--newt-radius-sm);
    background: var(--newt-bg-base);
    font-family: var(--newt-font-mono);
    font-size: 13px;
    word-break: break-all;
    color: var(--newt-text-primary);
  }
`

/**
 * `<newt-markdown content="**Hello** <@ada>">`: a message written in chat
 * markdown, rendered with the library's own elements. The source is parsed,
 * never injected as HTML.
 *
 * Properties: `resolveMention`, `resolveEmoji`, `labels`. With
 * `clickable-mentions` a mention is a button and fires `mention`.
 */
export class NewtMarkdown extends NewtElement {
  static override styles = styles
  static override properties = {
    content: { type: String },
    headingOffset: { type: Number, attribute: "heading-offset" },
    locale: { type: String },
    noLinkWarning: { type: Boolean, attribute: "no-link-warning" },
    clickableMentions: { type: Boolean, attribute: "clickable-mentions" },
    labels: { attribute: false },
    resolveMention: { attribute: false },
    resolveEmoji: { attribute: false },
    pending: { state: true },
  }
  static events = ["mention"]

  declare content: string | undefined
  declare headingOffset: number
  declare locale: string | undefined
  declare noLinkWarning: boolean
  declare clickableMentions: boolean
  declare labels: Partial<MarkdownLabels>
  declare resolveMention:
    | ((kind: MarkdownMentionKind, id: string) => MentionTarget | undefined)
    | undefined
  declare resolveEmoji:
    | ((emoji: {
        id: string
        name: string
        animated: boolean
      }) => string | undefined)
    | undefined
  declare pending: string

  #opener: HTMLElement | undefined

  constructor() {
    super()
    this.headingOffset = 2
    this.noLinkWarning = false
    this.clickableMentions = false
    this.labels = {}
    this.pending = ""
  }

  get #words() {
    return { ...LABELS, ...this.labels }
  }

  #target(kind: MarkdownMentionKind, id: string): MentionTarget {
    const resolved = this.resolveMention?.(kind, id)
    if (resolved) return resolved
    if (!/^\d+$/.test(id)) return { name: id }
    const unknown = {
      user: this.#words.unknownUser,
      role: this.#words.unknownRole,
      channel: this.#words.unknownChannel,
    }
    return { name: unknown[kind] }
  }

  #warn(event: Event, url: string) {
    if (this.noLinkWarning) return
    event.preventDefault()
    const active = this.shadowRoot?.activeElement
    this.#opener = active instanceof HTMLElement ? active : undefined
    this.pending = url
  }

  #inline(
    nodes: readonly MarkdownInline[],
    jumbo: boolean
  ): (TemplateResult | string)[] {
    return nodes.map((node) => {
      switch (node.type) {
        case "text":
          return html`<span class="text">${node.content}</span>`
        case "br":
          return html`<br />`
        case "strong":
          return html`<strong>${this.#inline(node.children, jumbo)}</strong>`
        case "em":
          return html`<em>${this.#inline(node.children, jumbo)}</em>`
        case "underline":
          return html`<span class="underline"
            >${this.#inline(node.children, jumbo)}</span
          >`
        case "strike":
          return html`<s>${this.#inline(node.children, jumbo)}</s>`
        case "spoiler":
          return html`<newt-spoiler label=${this.#words.spoiler}
            >${this.#inline(node.children, jumbo)}</newt-spoiler
          >`
        case "code":
          return html`<newt-inline-code>${node.content}</newt-inline-code>`
        case "link":
          return html`<a
            href=${node.url}
            target="_blank"
            rel="noopener noreferrer"
            title=${node.masked ? node.url : nothing}
            @click=${(event: Event) => {
              if (node.masked) this.#warn(event, node.url)
            }}
            >${this.#inline(node.children, jumbo)}</a
          >`
        case "mention": {
          const target = this.#target(node.kind, node.id)
          const press = () =>
            fire(this, "mention", { kind: node.kind, id: node.id })
          return html`<newt-mention
            type=${node.kind}
            color=${(node.kind === "role" && target.color) || nothing}
            avatar=${(node.kind === "user" && target.avatar) || nothing}
            ?interactive=${this.clickableMentions}
            @click=${this.clickableMentions ? press : nothing}
            >${PREFIX[node.kind]}${target.name}</newt-mention
          >`
        }
        case "everyone":
          return html`<newt-mention type="user">@${node.name}</newt-mention>`
        case "command":
          return html`<newt-mention type="app">/${node.name}</newt-mention>`
        case "emoji": {
          const src = this.resolveEmoji?.(node)
          return src
            ? html`<newt-emoji
                name=${node.name}
                src=${src}
                ?jumbo=${jumbo}
              ></newt-emoji>`
            : `:${node.name}:`
        }
        case "timestamp":
          return html`<newt-timestamp
            datetime=${new Date(node.value * 1000).toISOString()}
            format=${node.format}
            locale=${this.locale ?? nothing}
          ></newt-timestamp>`
      }
    })
  }

  #list(list: MarkdownList): TemplateResult {
    const items = list.items.map(
      (item) =>
        html`<li>
          ${this.#inline(item.children, false)}${item.sublist ? this.#list(item.sublist) : nothing}
        </li>`
    )
    return list.ordered
      ? html`<ol start=${list.start === 1 ? nothing : list.start}>
          ${items}
        </ol>`
      : html`<ul>
          ${items}
        </ul>`
  }

  #blocks(blocks: readonly MarkdownBlock[], jumbo: boolean): TemplateResult[] {
    return blocks.map((block) => {
      switch (block.type) {
        case "paragraph":
          return html`<p class=${jumbo ? "jumbo" : nothing}>
            ${this.#inline(block.children, jumbo)}
          </p>`
        case "heading": {
          const level = Math.min(6, block.level + this.headingOffset)
          const text = this.#inline(block.children, jumbo)
          const size = `level-${block.level}`
          if (level <= 1) return html`<h1 class=${size}>${text}</h1>`
          if (level === 2) return html`<h2 class=${size}>${text}</h2>`
          if (level === 3) return html`<h3 class=${size}>${text}</h3>`
          if (level === 4) return html`<h4 class=${size}>${text}</h4>`
          if (level === 5) return html`<h5 class=${size}>${text}</h5>`
          return html`<h6 class=${size}>${text}</h6>`
        }
        case "subtext":
          return html`<p class="subtext">
            ${this.#inline(block.children, jumbo)}
          </p>`
        case "quote":
          return html`<blockquote>
            ${this.#blocks(block.children, jumbo)}
          </blockquote>`
        case "list":
          return this.#list(block)
        case "codeBlock":
          return html`<newt-code-block>${block.content}</newt-code-block>`
      }
    })
  }

  #close = (event: Event) => {
    event.stopPropagation()
    this.pending = ""
    this.#opener?.focus()
  }

  override render() {
    const blocks = parseMarkdown(this.content ?? this.textContent?.trim() ?? "")
    const words = this.#words
    return html`<div part="body">
        ${this.#blocks(blocks, isEmojiOnly(blocks))}
      </div>
      <newt-modal ?open=${Boolean(this.pending)} @close=${this.#close}>
        <span slot="title">${words.linkWarningTitle}</span>
        ${words.linkWarningBody}
        <div class="address">${this.pending}</div>
        <newt-button slot="footer" variant="secondary" data-newt-close
          >${words.linkWarningCancel}</newt-button
        >
        <newt-button
          slot="footer"
          data-newt-close
          @click=${() => window.open(this.pending, "_blank", "noopener,noreferrer")}
          >${words.linkWarningConfirm}</newt-button
        >
      </newt-modal>`
  }
}

define("newt-markdown", NewtMarkdown)

declare global {
  interface HTMLElementTagNameMap {
    "newt-markdown": NewtMarkdown
  }
}
