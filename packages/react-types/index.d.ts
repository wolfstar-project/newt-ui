// Generated from `packages/elements/custom-elements.json` by
// `pnpm --filter @newtui/elements gen`. Do not edit.

import type { DetailedHTMLProps, HTMLAttributes } from "react"

type NewtProps<Own extends object> = Omit<
  DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>,
  keyof Own
> &
  Own

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "newt-avatar": NewtProps<{
        size?: "xs" | "sm" | "md" | "lg"
      }>
      "newt-badge": NewtProps<{
        dot?: boolean
        tone?: "brand" | "success" | "warning" | "danger"
      }>
      "newt-button": NewtProps<{
        disabled?: boolean
        full?: boolean
        loading?: boolean
        size?: "xs" | "sm" | "md" | "lg"
        type?: "button" | "submit" | "reset"
        variant?: "primary" | "secondary" | "success" | "danger" | "link"
      }>
      "newt-card": NewtProps<{}>
      "newt-divider": NewtProps<{
        "no-line"?: boolean
        size?: "sm" | "lg" | "small" | "large"
      }>
      "newt-inline-code": NewtProps<{}>
      "newt-kbd": NewtProps<{}>
      "newt-modal": NewtProps<{
        label?: string
        open?: boolean
        size?: "sm" | "md" | "lg"
      }>
      "newt-notif-badge": NewtProps<{
        kind?: "mention" | "unread"
      }>
      "newt-option": NewtProps<{
        disabled?: boolean
        value?: string
      }>
      "newt-progress": NewtProps<{
        label?: string
        tone?: "success" | "danger"
        value?: number
      }>
      "newt-radio": NewtProps<{
        checked?: boolean
        disabled?: boolean
        value?: string
      }>
      "newt-radio-group": NewtProps<{
        disabled?: boolean
        label?: string
        name?: string
        required?: boolean
        value?: string
      }>
      "newt-role-tag": NewtProps<{}>
      "newt-select-menu": NewtProps<{
        disabled?: boolean
        name?: string
        placeholder?: string
        required?: boolean
        value?: string
      }>
      "newt-skeleton": NewtProps<{
        variant?: "text" | "avatar" | "title"
      }>
      "newt-spoiler": NewtProps<{
        label?: string
        revealed?: boolean
      }>
      "newt-typing": NewtProps<{}>
    }
  }
}
