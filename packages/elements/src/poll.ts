import { html, nothing } from "lit"

import { defineStatic, fire } from "./static"

import css from "../../cli/registry/html/components/poll.css?raw"

export const NewtPoll = defineStatic({
  tag: "newt-poll",
  css: [css],
  display: "block",
  properties: { question: {}, footer: {} },
  render: (el) =>
    html`<div part="poll" class="newt-poll">
      <p part="question" class="newt-poll__question">${el.question}</p>
      <div class="newt-poll__answers"><slot></slot></div>
      <div part="footer" class="newt-poll__footer">${el.footer}</div>
    </div>`,
})

/**
 * `<newt-poll-answer value="fri" share="62" emoji="🌙" chosen>`. A press fires
 * `vote`; the counting is the application's.
 */
export const NewtPollAnswer = defineStatic({
  tag: "newt-poll-answer",
  css: [css],
  display: "block",
  properties: {
    value: {},
    emoji: {},
    share: { type: Number },
    chosen: { type: Boolean },
  },
  events: ["vote"],
  render: (el) =>
    html`<button
      part="answer"
      type="button"
      class="newt-poll__answer${el.chosen ? " newt-poll__answer--chosen" : ""}"
      style="inline-size: 100%"
      aria-pressed=${String(el.chosen)}
      @click=${() => fire(el, "vote", { value: el.value })}
    >
      ${
        el.emoji
          ? html`<span class="newt-poll__emoji" aria-hidden="true"
              >${el.emoji}</span
            >`
          : nothing
      }
      <span
        class="newt-poll__bar"
        style="inline-size: ${el.share ?? 0}%"
        aria-hidden="true"
      ></span>
      <span class="newt-poll__label"><slot></slot></span>
      <span class="newt-poll__share">${el.share ?? 0}%</span>
    </button>`,
})
