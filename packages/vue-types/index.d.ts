// Generated from `packages/elements/custom-elements.json` by
// `pnpm --filter @newtui/elements gen`. Do not edit.

import type { HTMLAttributes } from "vue"

type NewtProps<Own extends object> = new () => {
  $props: Omit<HTMLAttributes, keyof Own> & Own
}

declare module "vue" {
  interface GlobalComponents {
    NewtAvatar: NewtProps<{
      size?: "xs" | "sm" | "md" | "lg"
    }>
    NewtBadge: NewtProps<{
      dot?: boolean
      tone?: "brand" | "success" | "warning" | "danger"
    }>
    NewtButton: NewtProps<{
      disabled?: boolean
      full?: boolean
      loading?: boolean
      size?: "xs" | "sm" | "md" | "lg"
      type?: "button" | "submit" | "reset"
      variant?: "primary" | "secondary" | "success" | "danger" | "link"
    }>
    NewtCard: NewtProps<{}>
    NewtDivider: NewtProps<{
      "no-line"?: boolean
      size?: "sm" | "lg" | "small" | "large"
    }>
    NewtInlineCode: NewtProps<{}>
    NewtKbd: NewtProps<{}>
    NewtModal: NewtProps<{
      label?: string
      open?: boolean
      size?: "sm" | "md" | "lg"
      onClose?: (event: Event) => void
    }>
    NewtNotifBadge: NewtProps<{
      kind?: "mention" | "unread"
    }>
    NewtOption: NewtProps<{
      disabled?: boolean
      value?: string
    }>
    NewtProgress: NewtProps<{
      label?: string
      tone?: "success" | "danger"
      value?: number
    }>
    NewtRadio: NewtProps<{
      checked?: boolean
      disabled?: boolean
      value?: string
    }>
    NewtRadioGroup: NewtProps<{
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtRoleTag: NewtProps<{}>
    NewtSelectMenu: NewtProps<{
      disabled?: boolean
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtSkeleton: NewtProps<{
      variant?: "text" | "avatar" | "title"
    }>
    NewtSpoiler: NewtProps<{
      label?: string
      revealed?: boolean
      onChange?: (event: Event) => void
    }>
    NewtTyping: NewtProps<{}>
  }
}
