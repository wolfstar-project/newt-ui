/**
 * What `migrate elements` knows about the components the registry used to
 * install. Most were assembled from parts (`Card`, `CardTitle`, …) and the
 * element takes slots instead, so only a person can rewrite them.
 */

/**
 * Components that were a single tag, by registry slug. They are rewritten
 * when every prop they are given is an attribute of the element.
 */
export const SINGLE = {
  "action-row": "ActionRow",
  "avatar-group": "AvatarGroup",
  calendar: "Calendar",
  "color-picker": "ColorPicker",
  "command-palette": "CommandPalette",
  divider: "Divider",
  "entity-select": "EntitySelect",
  "expressions-picker": "ExpressionsPicker",
  "file-upload": "FileUpload",
  "inline-code": "InlineCode",
  markdown: "Markdown",
  mention: "Mention",
  "message-list": "MessageList",
  "notif-badge": "NotifBadge",
  "number-input": "NumberInput",
  "pin-input": "PinInput",
  "select-menu": "SelectMenu",
  skeleton: "Skeleton",
  slider: "Slider",
  spoiler: "Spoiler",
  stepper: "Stepper",
  "tag-input": "TagInput",
  "text-display": "TextDisplay",
  timestamp: "Timestamp",
  "token-field": "TokenField",
  tree: "Tree",
  typeset: "Typeset",
  "v2-container": "V2Container",
} satisfies Readonly<Record<string, string>>

/** Components made of parts, by registry slug: reported, never rewritten. */
export const COMPOUND = {
  accordion: "Accordion AccordionContent AccordionItem AccordionTrigger",
  alert: "Alert AlertActions AlertDescription AlertTitle",
  "app-invite":
    "AppInvite AppInviteBanner AppInviteBody AppInviteDescription AppInviteHeader AppInviteIcon AppInviteInfo AppInviteName",
  "app-launcher":
    "AppLauncher AppLauncherBack AppLauncherBody AppLauncherHandle AppLauncherHeader AppLauncherHeaderTitle AppLauncherItem AppLauncherItemIcon AppLauncherList AppLauncherPromoCard AppLauncherRecent AppLauncherRecents AppLauncherSearch AppLauncherSearchInput AppLauncherSection AppLauncherSectionHeader AppLauncherSectionTitle AppLauncherViewMore",
  attachment:
    "Attachment AttachmentIcon AttachmentMeta AttachmentName AttachmentSize",
  "audit-log": "AuditLog AuditLogChange AuditLogEntry",
  avatar: "Avatar AvatarFallback AvatarImage",
  "bot-command-card":
    "BotCommandCard BotCommandCardDescription BotCommandCardHeader BotCommandCardName BotCommandCardOption BotCommandCardOptions",
  breadcrumb: "Breadcrumb BreadcrumbItem",
  card: "Card CardDescription CardTitle",
  "channel-header":
    "ChannelHeader ChannelHeaderAction ChannelHeaderBack ChannelHeaderDivider ChannelHeaderIcon ChannelHeaderInfo ChannelHeaderName ChannelHeaderOnline ChannelHeaderSearch ChannelHeaderTitle ChannelHeaderToolbar ChannelHeaderTopic",
  "channel-info":
    "ChannelInfo ChannelInfoAction ChannelInfoActions ChannelInfoEmpty ChannelInfoEmptyBody ChannelInfoEmptyIcon ChannelInfoEmptyTitle ChannelInfoIcon ChannelInfoIdentity ChannelInfoName ChannelInfoPanel ChannelInfoToolbar ChannelInfoType",
  "channel-topic":
    "ChannelTopic ChannelTopicDescription ChannelTopicDivider ChannelTopicIcon ChannelTopicName",
  "channel-welcome":
    "ChannelWelcome ChannelWelcomeAction ChannelWelcomeDate ChannelWelcomeDescription ChannelWelcomeIcon ChannelWelcomeTitle",
  chat: "Chat ChatBody ChatFooter",
  "checkbox-group": "CheckboxGroup CheckboxOption",
  "code-block": "CodeBlock CodeToken",
  "context-menu":
    "ContextMenu ContextMenuContent ContextMenuGroup ContextMenuItem ContextMenuLabel ContextMenuSeparator ContextMenuShortcut ContextMenuTrigger",
  "cooldown-bar":
    "CooldownBar CooldownBarLabel CooldownBarTrack CooldownBarValue",
  "custom-emoji": "CustomEmoji",
  direction: "DirectionProvider",
  drawer:
    "Drawer DrawerBody DrawerClose DrawerContent DrawerDescription DrawerFooter DrawerHeader DrawerTitle DrawerTrigger",
  dropdown:
    "Dropdown DropdownContent DropdownGroup DropdownIcon DropdownItem DropdownItemDescription DropdownItemLabel DropdownItemText DropdownLabel DropdownRadioGroup DropdownRadioItem DropdownSeparator DropdownTrigger",
  embed:
    "Embed EmbedAuthor EmbedAuthorIcon EmbedAuthorName EmbedDescription EmbedEyebrow EmbedField EmbedFieldName EmbedFieldValue EmbedFields EmbedFooter EmbedFooterIcon EmbedFooterSeparator EmbedTimestamp EmbedTitle",
  "empty-state":
    "EmptyState EmptyStateDescription EmptyStateIcon EmptyStateTitle",
  "form-fields": "Checkbox Field FieldHelp Input Label Select Switch Textarea",
  invite:
    "Invite InviteBody InviteCount InviteCounts InviteEyebrow InviteIcon InviteInfo InviteName",
  "kbd-tag": "Kbd KbdTag",
  "media-gallery": "MediaGallery MediaGalleryItem",
  "member-list":
    "MemberList MemberListAppTag MemberListHeading MemberListInfo MemberListItem MemberListName MemberListNameRow MemberListRole MemberListSection",
  "message-composer": "MessageComposer",
  "message-group":
    "MessageGroup MessageGroupAuthor MessageGroupAvatar MessageGroupBody MessageGroupBotTag MessageGroupContent MessageGroupEphemeralAction MessageGroupEphemeralNotice MessageGroupHeader MessageGroupReactions MessageGroupReply MessageGroupTime",
  modal:
    "Modal ModalBody ModalClose ModalContent ModalDescription ModalFooter ModalHeader ModalTitle ModalTrigger",
  pagination: "LoadMore Pagination PaginationButton PaginationEllipsis",
  permission:
    "Permission PermissionDescription PermissionInfo PermissionName PermissionStates",
  poll: "Poll PollAnswer PollAnswers PollFooter PollQuestion",
  popover: "Popover PopoverAnchor PopoverContent PopoverTrigger",
  progress: "Progress ProgressLabel",
  radio: "Radio RadioGroup",
  reaction: "Reaction ReactionGroup",
  "reply-preview":
    "ReplyPreview ReplyPreviewAction ReplyPreviewAuthor ReplyPreviewAvatar ReplyPreviewCommand ReplyPreviewText",
  "role-tag": "RoleTag RoleTagDot",
  "scroll-area": "ScrollArea",
  scrollbar: "ScrollArea Scrollbar",
  section:
    "Section SectionAccessory SectionContent SectionHeading SectionThumbnail",
  "server-banner":
    "ServerBanner ServerBannerIcon ServerBannerInfo ServerBannerMeta ServerBannerMetaItem ServerBannerName",
  "side-nav": "SideNav SideNavGroup SideNavItem",
  "slash-command": "SlashCommand",
  "slash-command-suggestions":
    "SlashCommandAppIcon SlashCommandSuggestion SlashCommandSuggestionGroup SlashCommandSuggestionMatched SlashCommandSuggestions SlashCommandSuggestionsFooter SlashCommandSuggestionsHeader SlashCommandSuggestionsList SlashCommandSuggestionsRail SlashCommandSuggestionsRailItem",
  "stage-banner":
    "StageBanner StageBannerAction StageBannerClose StageBannerDot",
  "status-indicator": "StatusDot StatusIndicator",
  "system-message": "SystemMessage SystemMessageActor SystemMessageTime",
  table:
    "Table TableBody TableCaption TableCell TableHead TableHeader TableRow",
  tabs: "Tabs TabsContent TabsList TabsTrigger",
  "thread-preview":
    "ThreadPreview ThreadPreviewCount ThreadPreviewLast ThreadPreviewName ThreadPreviewSpine",
  timeline:
    "Timeline TimelineContent TimelineDot TimelineItem TimelineMeta TimelineTitle",
  toast:
    "Toast ToastAction ToastClose ToastContent ToastDescription ToastIcon ToastProvider ToastTitle ToastViewport",
  tooltip: "Tooltip TooltipContent TooltipProvider TooltipTrigger",
  "typing-indicator": "TypingIndicator TypingIndicatorDots",
  "user-panel": "UserPanel UserPanelActions UserPanelButton UserPanelInfo",
  "user-profile":
    "UserProfile UserProfileActions UserProfileAvatar UserProfileBanner UserProfileBio UserProfileBody UserProfileDivider UserProfileHandle UserProfileHead UserProfileName UserProfileRoles UserProfileSectionLabel",
  "voice-channel":
    "VoiceChannel VoiceChannelHeader VoiceChannelIcon VoiceChannelMember VoiceChannelMemberIcons VoiceChannelMembers",
} satisfies Readonly<Record<string, string>>
