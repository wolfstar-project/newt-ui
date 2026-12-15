// Generated from `packages/elements/custom-elements.json` by
// `pnpm --filter @newtui/elements gen`. Do not edit.

import type { HTMLAttributes } from "vue"

type NewtProps<Own extends object> = new () => {
  $props: Omit<HTMLAttributes, keyof Own> & Own
}

declare module "vue" {
  interface GlobalComponents {
    NewtAccordion: NewtProps<{
      exclusive?: boolean
    }>
    NewtAccordionItem: NewtProps<{
      heading?: string
      open?: boolean
      onToggle?: (event: Event) => void
    }>
    NewtActionRow: NewtProps<{}>
    NewtAlert: NewtProps<{
      heading?: string
      tone?: "info" | "success" | "warning" | "danger"
    }>
    NewtAppInvite: NewtProps<{
      action?: string
      banner?: string
      href?: string
      icon?: string
      name?: string
    }>
    NewtAppItem: NewtProps<{
      description?: string
      name?: string
      promoted?: boolean
      round?: boolean
      tile?: boolean
      value?: string
      onSelect?: (event: Event) => void
    }>
    NewtAppLauncher: NewtProps<{
      expandable?: boolean
      expanded?: boolean
      inline?: boolean
      label?: string
      modal?: boolean
      placeholder?: string
      sheet?: boolean
      onClose?: (event: Event) => void
      onSearch?: (event: Event) => void
      onToggle?: (event: Event) => void
    }>
    NewtAppRecent: NewtProps<{
      label?: string
    }>
    NewtAppSection: NewtProps<{
      heading?: string
      layout?: "stack" | "grid" | "recents"
      more?: boolean
      onMore?: (event: Event) => void
    }>
    NewtAttachment: NewtProps<{
      href?: string
      name?: string
      size?: string
    }>
    NewtAuditEntry: NewtProps<{
      datetime?: string
      expandable?: boolean
      kind?: "create" | "update" | "delete"
      open?: boolean
      time?: string
    }>
    NewtAuditLog: NewtProps<{
      label?: string
    }>
    NewtAvatar: NewtProps<{
      size?: "xs" | "sm" | "md" | "lg"
    }>
    NewtAvatarGroup: NewtProps<{
      label?: string
      overflow?: number
    }>
    NewtBadge: NewtProps<{
      dot?: boolean
      tone?: "brand" | "success" | "warning" | "danger"
    }>
    NewtBreadcrumb: NewtProps<{
      label?: string
    }>
    NewtBreadcrumbItem: NewtProps<{
      current?: boolean
      href?: string
    }>
    NewtButton: NewtProps<{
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
    NewtCalendar: NewtProps<{
      disabled?: boolean
      locale?: string
      max?: string
      min?: string
      name?: string
      required?: boolean
      value?: string
      "week-start"?: number
      onChange?: (event: Event) => void
    }>
    NewtCard: NewtProps<{}>
    NewtChannelAction: NewtProps<{
      disabled?: boolean
      label?: string
      pressed?: boolean
      search?: boolean
      toggle?: boolean
    }>
    NewtChannelHeader: NewtProps<{
      back?: boolean
      menu?: boolean
      name?: string
      online?: string
      topic?: string
      unread?: number
      onBack?: (event: Event) => void
      onTitle?: (event: Event) => void
    }>
    NewtChannelInfo: NewtProps<{
      heading?: string
      inline?: boolean
      label?: string
      modal?: boolean
      subheading?: string
      onClose?: (event: Event) => void
    }>
    NewtChannelInfoAction: NewtProps<{
      disabled?: boolean
      label?: string
    }>
    NewtChannelTopic: NewtProps<{
      name?: string
    }>
    NewtChannelWelcome: NewtProps<{
      action?: string
      date?: string
      datetime?: string
      heading?: string
      onAction?: (event: Event) => void
    }>
    NewtChat: NewtProps<{
      label?: string
    }>
    NewtCheckbox: NewtProps<{
      checked?: boolean
      disabled?: boolean
      indeterminate?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtCheckboxGroup: NewtProps<{
      label?: string
      onValues?: (event: Event) => void
    }>
    NewtCodeBlock: NewtProps<{}>
    NewtColorPicker: NewtProps<{
      colors?: string
      custom?: boolean
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtCommand: NewtProps<{
      label?: string
      name?: string
      path?: string
    }>
    NewtCommandCard: NewtProps<{
      bot?: string
      description?: string
      name?: string
    }>
    NewtCommandCardOption: NewtProps<{
      name?: string
      required?: boolean
      type?: string
    }>
    NewtCommandFilter: NewtProps<{
      label?: string
      pressed?: boolean
      value?: string
      onFilter?: (event: Event) => void
    }>
    NewtCommandOption: NewtProps<{
      focused?: boolean
      name?: string
      placeholder?: string
      value?: string
    }>
    NewtCommandPalette: NewtProps<{
      "empty-text"?: string
      label?: string
      open?: boolean
      placeholder?: string
      onClose?: (event: Event) => void
      onSelect?: (event: Event) => void
    }>
    NewtCommandSuggestion: NewtProps<{
      app?: string
      description?: string
      disabled?: boolean
      name?: string
    }>
    NewtCommandSuggestions: NewtProps<{
      heading?: string
      label?: string
      onSelect?: (event: Event) => void
    }>
    NewtComposer: NewtProps<{
      disabled?: boolean
      name?: string
      narrow?: boolean
      placeholder?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onSend?: (event: Event) => void
    }>
    NewtContextMenu: NewtProps<{
      label?: string
      open?: boolean
      onToggle?: (event: Event) => void
      onSelect?: (event: Event) => void
    }>
    NewtCooldown: NewtProps<{
      label?: string
      ready?: boolean
      remaining?: string
      value?: number
    }>
    NewtDivider: NewtProps<{
      "no-line"?: boolean
      size?: "sm" | "lg" | "small" | "large"
    }>
    NewtDrawer: NewtProps<{
      heading?: string
      label?: string
      open?: boolean
      side?: "end" | "start" | "bottom"
      onClose?: (event: Event) => void
    }>
    NewtDropdown: NewtProps<{
      label?: string
      open?: boolean
      onToggle?: (event: Event) => void
      onSelect?: (event: Event) => void
    }>
    NewtEmbed: NewtProps<{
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
    NewtEmbedField: NewtProps<{
      name?: string
    }>
    NewtEmoji: NewtProps<{
      jumbo?: boolean
      name?: string
      src?: string
    }>
    NewtEmptyState: NewtProps<{
      heading?: string
    }>
    NewtEntitySelect: NewtProps<{
      disabled?: boolean
      label?: string
      max?: number
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtExpressionsPicker: NewtProps<{
      current?: string
      disabled?: boolean
      label?: string
      onSelect?: (event: Event) => void
    }>
    NewtFileUpload: NewtProps<{
      accept?: string
      disabled?: boolean
      hint?: string
      multiple?: boolean
      name?: string
      required?: boolean
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtGallery: NewtProps<{}>
    NewtInlineCode: NewtProps<{}>
    NewtInput: NewtProps<{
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
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtInvite: NewtProps<{
      action?: string
      eyebrow?: string
      href?: string
      icon?: string
      members?: string
      name?: string
      online?: string
    }>
    NewtKbd: NewtProps<{}>
    NewtLoadMore: NewtProps<{}>
    NewtMarkdown: NewtProps<{
      "clickable-mentions"?: boolean
      content?: string
      "heading-offset"?: number
      locale?: string
      "no-link-warning"?: boolean
      onMention?: (event: Event) => void
    }>
    NewtMember: NewtProps<{
      app?: boolean
      color?: string
      interactive?: boolean
      name?: string
      note?: string
      offline?: boolean
      status?: "online" | "idle" | "dnd" | "offline" | "streaming"
    }>
    NewtMemberList: NewtProps<{
      heading?: string
      offline?: boolean
    }>
    NewtMention: NewtProps<{
      avatar?: string
      color?: string
      href?: string
      interactive?: boolean
      type?: "user" | "channel" | "role" | "app"
    }>
    NewtMenuItem: NewtProps<{
      danger?: boolean
      description?: string
      disabled?: boolean
      shortcut?: string
      value?: string
    }>
    NewtMenuSeparator: NewtProps<{}>
    NewtMessageGroup: NewtProps<{
      author?: string
      bot?: boolean
      color?: string
      datetime?: string
      ephemeral?: boolean
      time?: string
      verified?: boolean
      "with-reply"?: boolean
      onDismiss?: (event: Event) => void
    }>
    NewtMessageList: NewtProps<{
      label?: string
    }>
    NewtModal: NewtProps<{
      label?: string
      open?: boolean
      size?: "sm" | "md" | "lg"
      onClose?: (event: Event) => void
    }>
    NewtNotifBadge: NewtProps<{
      kind?: "mention" | "unread"
    }>
    NewtNumberInput: NewtProps<{
      disabled?: boolean
      label?: string
      max?: number
      min?: number
      name?: string
      required?: boolean
      step?: number
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtOption: NewtProps<{
      color?: string
      count?: string
      disabled?: boolean
      value?: string
    }>
    NewtPagination: NewtProps<{
      label?: string
      page?: number
      total?: number
      onPage?: (event: Event) => void
    }>
    NewtPaletteGroup: NewtProps<{
      label?: string
    }>
    NewtPaletteItem: NewtProps<{
      description?: string
      keywords?: string
      "prefix-text"?: string
      shortcut?: string
      value?: string
    }>
    NewtPermission: NewtProps<{
      description?: string
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: "deny" | "inherit" | "allow"
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtPinInput: NewtProps<{
      alphanumeric?: boolean
      disabled?: boolean
      label?: string
      length?: number
      name?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
      onComplete?: (event: Event) => void
    }>
    NewtPoll: NewtProps<{
      footer?: string
      question?: string
    }>
    NewtPollAnswer: NewtProps<{
      chosen?: boolean
      emoji?: string
      share?: number
      value?: string
      onVote?: (event: Event) => void
    }>
    NewtPopover: NewtProps<{
      align?: "start" | "center" | "end"
      label?: string
      open?: boolean
      side?: "bottom" | "top"
      onToggle?: (event: Event) => void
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
    NewtReaction: NewtProps<{
      count?: number
      emoji?: string
      label?: string
      pressed?: boolean
      onToggle?: (event: Event) => void
    }>
    NewtReactionGroup: NewtProps<{}>
    NewtReply: NewtProps<{
      action?: string
      author?: string
      avatar?: string
      command?: string
    }>
    NewtRoleTag: NewtProps<{}>
    NewtScrollArea: NewtProps<{
      "auto-hide"?: boolean
      focusable?: boolean
      label?: string
      overlay?: boolean
    }>
    NewtSection: NewtProps<{
      heading?: string
    }>
    NewtSelect: NewtProps<{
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
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtSelectMenu: NewtProps<{
      disabled?: boolean
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtServerBanner: NewtProps<{
      members?: string
      name?: string
      online?: string
    }>
    NewtSideNav: NewtProps<{
      label?: string
    }>
    NewtSideNavGroup: NewtProps<{
      heading?: string
    }>
    NewtSideNavItem: NewtProps<{
      badge?: string
      current?: boolean
      danger?: boolean
      href?: string
    }>
    NewtSkeleton: NewtProps<{
      variant?: "text" | "avatar" | "title"
    }>
    NewtSlider: NewtProps<{
      disabled?: boolean
      label?: string
      marks?: string
      max?: number
      min?: number
      name?: string
      required?: boolean
      step?: number
      value?: number
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtSpoiler: NewtProps<{
      label?: string
      revealed?: boolean
      onChange?: (event: Event) => void
    }>
    NewtStageBanner: NewtProps<{
      action?: string
      dismissible?: boolean
      onAction?: (event: Event) => void
      onDismiss?: (event: Event) => void
    }>
    NewtStatus: NewtProps<{
      label?: string
      status?: "online" | "idle" | "dnd" | "offline" | "streaming"
    }>
    NewtStep: NewtProps<{
      heading?: string
      state?: "upcoming" | "current" | "complete"
      vertical?: boolean
    }>
    NewtStepper: NewtProps<{
      vertical?: boolean
    }>
    NewtSwitch: NewtProps<{
      checked?: boolean
      disabled?: boolean
      label?: string
      name?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtSystemMessage: NewtProps<{
      actor?: string
      time?: string
      type?: "join" | "leave" | "boost" | "pin" | "call"
    }>
    NewtTab: NewtProps<{
      disabled?: boolean
      pill?: boolean
      selected?: boolean
      value?: string
    }>
    NewtTabPanel: NewtProps<{
      value?: string
    }>
    NewtTable: NewtProps<{}>
    NewtTabs: NewtProps<{
      label?: string
      pill?: boolean
      value?: string
      onChange?: (event: Event) => void
    }>
    NewtTagInput: NewtProps<{
      disabled?: boolean
      label?: string
      name?: string
      placeholder?: string
      required?: boolean
      value?: string
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtTextDisplay: NewtProps<{
      variant?: "heading-1" | "heading-2" | "heading-3" | "subtext"
    }>
    NewtTextarea: NewtProps<{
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
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
    }>
    NewtThread: NewtProps<{
      count?: string
      href?: string
      name?: string
    }>
    NewtTimeline: NewtProps<{}>
    NewtTimelineItem: NewtProps<{
      heading?: string
      meta?: string
      tone?: "success" | "danger" | "brand"
    }>
    NewtTimestamp: NewtProps<{
      datetime?: string
      format?: "relative" | "short" | "long" | "shortTime" | "longTime" | "shortDate" | "longDate" | "shortDateTime" | "longDateTime"
      locale?: string
    }>
    NewtToast: NewtProps<{
      description?: string
      duration?: number
      heading?: string
      variant?: "info" | "success" | "warning" | "danger"
      onDismiss?: (event: Event) => void
    }>
    NewtToastViewport: NewtProps<{
      inline?: boolean
    }>
    NewtTokenField: NewtProps<{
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
      onInput?: (event: Event) => void
      onChange?: (event: Event) => void
      onCopyToken?: (event: Event) => void
    }>
    NewtTooltip: NewtProps<{
      side?: "top" | "bottom" | "start" | "end"
      text?: string
    }>
    NewtTree: NewtProps<{
      label?: string
      value?: string
      onChange?: (event: Event) => void
    }>
    NewtTreeItem: NewtProps<{
      badge?: string
      expanded?: boolean
      "prefix-text"?: string
      selected?: boolean
      value?: string
    }>
    NewtTypeset: NewtProps<{
      measure?: boolean
      variant?: "docs" | "chat" | "article"
    }>
    NewtTyping: NewtProps<{}>
    NewtUserPanel: NewtProps<{
      name?: string
      status?: string
    }>
    NewtUserPanelButton: NewtProps<{
      label?: string
      pressed?: boolean
      toggle?: boolean
      onToggle?: (event: Event) => void
    }>
    NewtUserProfile: NewtProps<{
      "about-label"?: string
      banner?: string
      handle?: string
      name?: string
      "roles-label"?: string
    }>
    NewtV2Container: NewtProps<{
      accent?: string
    }>
    NewtVoiceChannel: NewtProps<{
      name?: string
    }>
    NewtVoiceMember: NewtProps<{
      muted?: boolean
      name?: string
    }>
  }
}
