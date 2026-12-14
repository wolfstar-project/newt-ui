// Generated from `packages/elements/custom-elements.json` by
// `pnpm --filter @newtui/elements gen`. Do not edit.

import type { HTMLAttributes } from "svelte/elements"

type NewtProps<Own extends object> = Omit<HTMLAttributes<HTMLElement>, keyof Own> &
  Own

declare module "svelte/elements" {
  interface SvelteHTMLElements {
    "newt-accordion": NewtProps<{
      exclusive?: boolean
    }>
    "newt-accordion-item": NewtProps<{
      heading?: string
      open?: boolean
      ontoggle?: (event: Event) => void
    }>
    "newt-action-row": NewtProps<{}>
    "newt-alert": NewtProps<{
      heading?: string
      tone?: "info" | "success" | "warning" | "danger"
    }>
    "newt-app-invite": NewtProps<{
      action?: string
      banner?: string
      href?: string
      icon?: string
      name?: string
    }>
    "newt-app-item": NewtProps<{
      description?: string
      name?: string
      promoted?: boolean
      round?: boolean
      tile?: boolean
      value?: string
      onselect?: (event: Event) => void
    }>
    "newt-app-launcher": NewtProps<{
      expandable?: boolean
      expanded?: boolean
      inline?: boolean
      label?: string
      modal?: boolean
      placeholder?: string
      sheet?: boolean
      onclose?: (event: Event) => void
      onsearch?: (event: Event) => void
      ontoggle?: (event: Event) => void
    }>
    "newt-app-recent": NewtProps<{
      label?: string
    }>
    "newt-app-section": NewtProps<{
      heading?: string
      layout?: "stack" | "grid" | "recents"
      more?: boolean
      onmore?: (event: Event) => void
    }>
    "newt-attachment": NewtProps<{
      href?: string
      name?: string
      size?: string
    }>
    "newt-audit-entry": NewtProps<{
      datetime?: string
      expandable?: boolean
      kind?: "create" | "update" | "delete"
      open?: boolean
      time?: string
    }>
    "newt-audit-log": NewtProps<{
      label?: string
    }>
    "newt-avatar": NewtProps<{
      size?: "xs" | "sm" | "md" | "lg"
    }>
    "newt-avatar-group": NewtProps<{
      label?: string
      overflow?: number
    }>
    "newt-badge": NewtProps<{
      dot?: boolean
      tone?: "brand" | "success" | "warning" | "danger"
    }>
    "newt-breadcrumb": NewtProps<{
      label?: string
    }>
    "newt-breadcrumb-item": NewtProps<{
      current?: boolean
      href?: string
    }>
    "newt-button": NewtProps<{
      disabled?: boolean
      full?: boolean
      href?: string
      label?: string
      loading?: boolean
      name?: string
      rel?: string
      required?: boolean
      size?: "xs" | "sm" | "md" | "message" | "lg" | "icon"
      target?: string
      type?: "button" | "submit" | "reset"
      variant?: "primary" | "secondary" | "success" | "danger" | "link"
    }>
    "newt-calendar": NewtProps<{
      disabled?: boolean
      locale?: string
      max?: string
      min?: string
      name?: string
      required?: boolean
      value?: string
      "week-start"?: number
      onchange?: (event: Event) => void
    }>
    "newt-card": NewtProps<{}>
    "newt-channel-action": NewtProps<{
      disabled?: boolean
      label?: string
      pressed?: boolean
      search?: boolean
      toggle?: boolean
    }>
    "newt-channel-header": NewtProps<{
      back?: boolean
      menu?: boolean
      name?: string
      online?: string
      topic?: string
      unread?: number
      onback?: (event: Event) => void
      ontitle?: (event: Event) => void
    }>
    "newt-channel-info": NewtProps<{
      heading?: string
      inline?: boolean
      label?: string
      modal?: boolean
      subheading?: string
      onclose?: (event: Event) => void
    }>
    "newt-channel-info-action": NewtProps<{
      disabled?: boolean
      label?: string
    }>
    "newt-channel-topic": NewtProps<{
      name?: string
    }>
    "newt-channel-welcome": NewtProps<{
      action?: string
      date?: string
      datetime?: string
      heading?: string
      onaction?: (event: Event) => void
    }>
    "newt-chat": NewtProps<{
      label?: string
    }>
    "newt-checkbox": NewtProps<{
      checked?: boolean
      disabled?: boolean
      indeterminate?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-checkbox-group": NewtProps<{
      label?: string
      onvalues?: (event: Event) => void
    }>
    "newt-code-block": NewtProps<{}>
    "newt-color-picker": NewtProps<{
      colors?: string
      custom?: boolean
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-command": NewtProps<{
      label?: string
      name?: string
      path?: string
    }>
    "newt-command-card": NewtProps<{
      bot?: string
      description?: string
      name?: string
    }>
    "newt-command-card-option": NewtProps<{
      name?: string
      required?: boolean
      type?: string
    }>
    "newt-command-filter": NewtProps<{
      label?: string
      pressed?: boolean
      value?: string
      onfilter?: (event: Event) => void
    }>
    "newt-command-option": NewtProps<{
      focused?: boolean
      name?: string
      placeholder?: string
      value?: string
    }>
    "newt-command-palette": NewtProps<{
      "empty-text"?: string
      label?: string
      open?: boolean
      placeholder?: string
      onclose?: (event: Event) => void
      onselect?: (event: Event) => void
    }>
    "newt-command-suggestion": NewtProps<{
      app?: string
      description?: string
      disabled?: boolean
      name?: string
    }>
    "newt-command-suggestions": NewtProps<{
      heading?: string
      label?: string
      onselect?: (event: Event) => void
    }>
    "newt-composer": NewtProps<{
      disabled?: boolean
      name?: string
      narrow?: boolean
      placeholder?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onsend?: (event: Event) => void
    }>
    "newt-context-menu": NewtProps<{
      label?: string
      open?: boolean
      ontoggle?: (event: Event) => void
      onselect?: (event: Event) => void
    }>
    "newt-cooldown": NewtProps<{
      label?: string
      ready?: boolean
      remaining?: string
      value?: number
    }>
    "newt-divider": NewtProps<{
      "no-line"?: boolean
      size?: "sm" | "lg" | "small" | "large"
    }>
    "newt-drawer": NewtProps<{
      heading?: string
      label?: string
      open?: boolean
      side?: "end" | "start" | "bottom"
      onclose?: (event: Event) => void
    }>
    "newt-dropdown": NewtProps<{
      label?: string
      open?: boolean
      ontoggle?: (event: Event) => void
      onselect?: (event: Event) => void
    }>
    "newt-embed": NewtProps<{
      author?: string
      "author-icon"?: string
      color?: string
      eyebrow?: string
      footer?: string
      "footer-icon"?: string
      heading?: string
      href?: string
      timestamp?: string
    }>
    "newt-embed-field": NewtProps<{
      name?: string
    }>
    "newt-emoji": NewtProps<{
      jumbo?: boolean
      name?: string
      src?: string
    }>
    "newt-empty-state": NewtProps<{
      heading?: string
    }>
    "newt-entity-select": NewtProps<{
      disabled?: boolean
      label?: string
      max?: number
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-expressions-picker": NewtProps<{
      current?: string
      disabled?: boolean
      label?: string
      onselect?: (event: Event) => void
    }>
    "newt-file-upload": NewtProps<{
      accept?: string
      disabled?: boolean
      hint?: string
      multiple?: boolean
      name?: string
      required?: boolean
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-gallery": NewtProps<{}>
    "newt-inline-code": NewtProps<{}>
    "newt-input": NewtProps<{
      autocomplete?: string
      disabled?: boolean
      error?: string
      help?: string
      label?: string
      maxlength?: number
      name?: string
      pattern?: string
      placeholder?: string
      readonly?: boolean
      required?: boolean
      size?: "sm"
      type?: "text" | "email" | "password" | "search" | "tel" | "url" | "date" | "time"
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-invite": NewtProps<{
      action?: string
      eyebrow?: string
      href?: string
      icon?: string
      members?: string
      name?: string
      online?: string
    }>
    "newt-kbd": NewtProps<{}>
    "newt-load-more": NewtProps<{}>
    "newt-markdown": NewtProps<{
      "clickable-mentions"?: boolean
      content?: string
      "heading-offset"?: number
      locale?: string
      "no-link-warning"?: boolean
      onmention?: (event: Event) => void
    }>
    "newt-member": NewtProps<{
      app?: boolean
      color?: string
      interactive?: boolean
      name?: string
      note?: string
      offline?: boolean
      status?: "online" | "idle" | "dnd" | "offline" | "streaming"
    }>
    "newt-member-list": NewtProps<{
      heading?: string
      offline?: boolean
    }>
    "newt-mention": NewtProps<{
      avatar?: string
      color?: string
      href?: string
      interactive?: boolean
      type?: "user" | "channel" | "role" | "app"
    }>
    "newt-menu-item": NewtProps<{
      danger?: boolean
      description?: string
      disabled?: boolean
      shortcut?: string
      value?: string
    }>
    "newt-menu-separator": NewtProps<{}>
    "newt-message-group": NewtProps<{
      author?: string
      bot?: boolean
      color?: string
      datetime?: string
      ephemeral?: boolean
      time?: string
      verified?: boolean
      "with-reply"?: boolean
      ondismiss?: (event: Event) => void
    }>
    "newt-message-list": NewtProps<{
      label?: string
    }>
    "newt-modal": NewtProps<{
      label?: string
      open?: boolean
      size?: "sm" | "md" | "lg"
      onclose?: (event: Event) => void
    }>
    "newt-notif-badge": NewtProps<{
      kind?: "mention" | "unread"
    }>
    "newt-number-input": NewtProps<{
      disabled?: boolean
      label?: string
      max?: number
      min?: number
      name?: string
      required?: boolean
      step?: number
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-option": NewtProps<{
      color?: string
      count?: string
      disabled?: boolean
      value?: string
    }>
    "newt-pagination": NewtProps<{
      label?: string
      page?: number
      total?: number
      onpage?: (event: Event) => void
    }>
    "newt-palette-group": NewtProps<{
      label?: string
    }>
    "newt-palette-item": NewtProps<{
      description?: string
      keywords?: string
      "prefix-text"?: string
      shortcut?: string
      value?: string
    }>
    "newt-permission": NewtProps<{
      description?: string
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: "deny" | "inherit" | "allow"
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-pin-input": NewtProps<{
      alphanumeric?: boolean
      disabled?: boolean
      label?: string
      length?: number
      name?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
      oncomplete?: (event: Event) => void
    }>
    "newt-poll": NewtProps<{
      footer?: string
      question?: string
    }>
    "newt-poll-answer": NewtProps<{
      chosen?: boolean
      emoji?: string
      share?: number
      value?: string
      onvote?: (event: Event) => void
    }>
    "newt-popover": NewtProps<{
      align?: "start" | "center" | "end"
      label?: string
      open?: boolean
      side?: "bottom" | "top"
      ontoggle?: (event: Event) => void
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
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-reaction": NewtProps<{
      count?: number
      emoji?: string
      label?: string
      pressed?: boolean
      ontoggle?: (event: Event) => void
    }>
    "newt-reaction-group": NewtProps<{}>
    "newt-reply": NewtProps<{
      action?: string
      author?: string
      avatar?: string
      command?: string
    }>
    "newt-role-tag": NewtProps<{}>
    "newt-scroll-area": NewtProps<{
      "auto-hide"?: boolean
      focusable?: boolean
      label?: string
      overlay?: boolean
    }>
    "newt-section": NewtProps<{
      heading?: string
    }>
    "newt-select": NewtProps<{
      disabled?: boolean
      error?: string
      help?: string
      label?: string
      name?: string
      placeholder?: string
      readonly?: boolean
      required?: boolean
      size?: "sm"
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-select-menu": NewtProps<{
      disabled?: boolean
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-server-banner": NewtProps<{
      members?: string
      name?: string
      online?: string
    }>
    "newt-side-nav": NewtProps<{
      label?: string
    }>
    "newt-side-nav-group": NewtProps<{
      heading?: string
    }>
    "newt-side-nav-item": NewtProps<{
      badge?: string
      current?: boolean
      danger?: boolean
      href?: string
    }>
    "newt-skeleton": NewtProps<{
      variant?: "text" | "avatar" | "title"
    }>
    "newt-slider": NewtProps<{
      disabled?: boolean
      label?: string
      marks?: string
      max?: number
      min?: number
      name?: string
      required?: boolean
      step?: number
      value?: number
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-spoiler": NewtProps<{
      label?: string
      revealed?: boolean
      onchange?: (event: Event) => void
    }>
    "newt-stage-banner": NewtProps<{
      action?: string
      dismissible?: boolean
      onaction?: (event: Event) => void
      ondismiss?: (event: Event) => void
    }>
    "newt-status": NewtProps<{
      label?: string
      status?: "online" | "idle" | "dnd" | "offline" | "streaming"
    }>
    "newt-step": NewtProps<{
      heading?: string
      state?: "upcoming" | "current" | "complete"
      vertical?: boolean
    }>
    "newt-stepper": NewtProps<{
      vertical?: boolean
    }>
    "newt-switch": NewtProps<{
      checked?: boolean
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-system-message": NewtProps<{
      actor?: string
      time?: string
      type?: "join" | "leave" | "boost" | "pin" | "call"
    }>
    "newt-tab": NewtProps<{
      disabled?: boolean
      pill?: boolean
      selected?: boolean
      value?: string
    }>
    "newt-tab-panel": NewtProps<{
      value?: string
    }>
    "newt-table": NewtProps<{}>
    "newt-tabs": NewtProps<{
      label?: string
      pill?: boolean
      value?: string
      onchange?: (event: Event) => void
    }>
    "newt-tag-input": NewtProps<{
      disabled?: boolean
      label?: string
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-text-display": NewtProps<{
      variant?: "heading-1" | "heading-2" | "heading-3" | "subtext"
    }>
    "newt-textarea": NewtProps<{
      disabled?: boolean
      error?: string
      help?: string
      label?: string
      maxlength?: number
      name?: string
      placeholder?: string
      readonly?: boolean
      required?: boolean
      rows?: number
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
    }>
    "newt-thread": NewtProps<{
      count?: string
      href?: string
      name?: string
    }>
    "newt-timeline": NewtProps<{}>
    "newt-timeline-item": NewtProps<{
      heading?: string
      meta?: string
      tone?: "success" | "danger" | "brand"
    }>
    "newt-timestamp": NewtProps<{
      datetime?: string
      format?: "relative" | "short" | "long" | "shortTime" | "longTime" | "shortDate" | "longDate" | "shortDateTime" | "longDateTime"
      locale?: string
    }>
    "newt-toast": NewtProps<{
      description?: string
      duration?: number
      heading?: string
      variant?: "info" | "success" | "warning" | "danger"
      ondismiss?: (event: Event) => void
    }>
    "newt-toast-viewport": NewtProps<{
      inline?: boolean
    }>
    "newt-token-field": NewtProps<{
      disabled?: boolean
      error?: string
      help?: string
      label?: string
      name?: string
      placeholder?: string
      readonly?: boolean
      required?: boolean
      revealed?: boolean
      value?: string
      oninput?: (event: Event) => void
      onchange?: (event: Event) => void
      "oncopy-token"?: (event: Event) => void
    }>
    "newt-tooltip": NewtProps<{
      side?: "top" | "bottom" | "start" | "end"
      text?: string
    }>
    "newt-tree": NewtProps<{
      label?: string
      value?: string
      onchange?: (event: Event) => void
    }>
    "newt-tree-item": NewtProps<{
      badge?: string
      expanded?: boolean
      "prefix-text"?: string
      selected?: boolean
      value?: string
    }>
    "newt-typeset": NewtProps<{
      measure?: boolean
      variant?: "docs" | "chat" | "article"
    }>
    "newt-typing": NewtProps<{}>
    "newt-user-panel": NewtProps<{
      name?: string
      status?: string
    }>
    "newt-user-panel-button": NewtProps<{
      label?: string
      pressed?: boolean
      toggle?: boolean
      ontoggle?: (event: Event) => void
    }>
    "newt-user-profile": NewtProps<{
      "about-label"?: string
      banner?: string
      handle?: string
      name?: string
      "roles-label"?: string
    }>
    "newt-v2-container": NewtProps<{
      accent?: string
    }>
    "newt-voice-channel": NewtProps<{
      name?: string
    }>
    "newt-voice-member": NewtProps<{
      muted?: boolean
      name?: string
    }>
  }
}
