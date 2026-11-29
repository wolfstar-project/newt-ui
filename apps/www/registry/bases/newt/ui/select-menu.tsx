"use client"

import { Select as SelectPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"
import {
  controlVariants,
  useControlWiring,
} from "@/registry/bases/newt/ui/form-fields"

export interface SelectMenuOption {
  value: string
  label: string
  /** Secondary line under the label. */
  description?: string
  /**
   * Rendered before the label, in the row and on the trigger once chosen —
   * what the client's device pickers use to tell a microphone from a monitor
   * at a glance. Sized by the menu, so pass the glyph and nothing else.
   */
  icon?: React.ReactNode
  /**
   * A unicode emoji drawn in the place of `icon`, for an option that has no
   * node to pass. `icon` wins when an option carries both.
   */
  emoji?: string
  /**
   * A muted aside after the label on the trigger, for what the option resolves
   * to. It is the first thing allowed to truncate.
   */
  note?: string
  disabled?: boolean
}

/**
 * What a select attached to a message may carry. The platform rejects a
 * payload with more, so a menu that rendered them would be showing something
 * that cannot exist.
 */
export const SELECT_MENU_MAX_OPTIONS = 25

/* The name a menu gets when nothing else names it. */
const DEFAULT_LABEL = "Select an option"

/**
 * Where the menu is: in a message, or in a settings panel. The two are not the
 * same control — a message select caps its list, shows the scrollbar it needs
 * to say the list continues, and marks nothing as chosen, because the choice
 * is submitted rather than kept. A settings select has no cap and keeps a tick
 * against the row that is in force.
 */
export type SelectMenuVariant = "settings" | "message"

/**
 * The side of the trigger the panel opens on. The panel flips to the opposite
 * side when the preferred one has no room.
 */
export type SelectMenuSide = "top" | "right" | "bottom" | "left"

/** How the panel lines up with the trigger along its side. */
export type SelectMenuAlign = "start" | "center" | "end"

/** The trigger height: `md` is 40px, `sm` 32px, as on `Input`. */
export type SelectMenuSize = "sm" | "md"

/** What a row render prop is told about the option it draws. */
export interface SelectMenuItemState {
  index: number
  selected: boolean
}

export interface SelectMenuProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onSelect" | "defaultValue"
> {
  options: readonly SelectMenuOption[]
  variant?: SelectMenuVariant
  /** Controlled selection. Leave undefined to let the menu own it. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  /** The trigger height: `md` is 40px, `sm` 32px. */
  size?: SelectMenuSize
  /**
   * Marks the menu as failing validation: sets `aria-invalid` and the
   * danger edge on the trigger. Inside a `Field`, the field's `invalid`
   * applies when this is left undefined, and the trigger is described by the
   * field's help and error lines.
   */
  invalid?: boolean
  /**
   * Accessible name of the trigger and the listbox. Outside a `Field` it
   * defaults to "Select an option". Inside a `Field` the trigger takes its
   * name from the field's `Label` unless you pass one.
   */
  label?: string
  /**
   * The element the panel is portalled into. Defaults to `document.body`;
   * pass the enclosing native `<dialog>` or a themed wrapper to keep it there.
   */
  container?: React.ComponentProps<typeof SelectPrimitive.Portal>["container"]
  /**
   * The side of the trigger the panel opens on. It flips to the opposite side
   * when the preferred one has no room.
   */
  side?: SelectMenuSide
  /** How the panel lines up with the trigger along that side. */
  align?: SelectMenuAlign
  /** Classes merged onto the trigger button, to size or restyle it. */
  triggerClassName?: string
  /** Classes merged onto the panel. */
  contentClassName?: string
  /**
   * Replaces what a row draws: the icon or emoji, the label and the
   * description. The row itself and its tick stay the menu's. The Vue port
   * takes the same content through its `#item` slot.
   */
  renderItem?: (
    option: SelectMenuOption,
    state: SelectMenuItemState
  ) => React.ReactNode
  /**
   * Replaces the text of the description of an option that has one. The Vue
   * port takes the same content through its `#item-description` slot.
   */
  renderItemDescription?: (
    option: SelectMenuOption,
    state: SelectMenuItemState
  ) => React.ReactNode
}

/*
 * The trigger is the box of `Input`: the same height, edge, hover, inset
 * focus ring, invalid edge and disabled dimming. An open list keeps the ring,
 * because focus moves into the list while it is open. The chevron sits 12px
 * from the outer edge, as on `Select`.
 */
const triggerClassName =
  "group cursor-pointer justify-between gap-[var(--newt-space-2)] py-0 ps-[var(--newt-space-3)] pe-[calc(var(--newt-space-3)-1px)] text-start data-[state=open]:border-newt-focus-ring data-[state=open]:outline data-[state=open]:outline-2 data-[state=open]:outline-offset-[-2px] data-[state=open]:outline-newt-focus-ring data-[invalid]:data-[state=open]:border-newt-text-danger data-[invalid]:data-[state=open]:outline-newt-text-danger"

/*
 * The panel: 4px off the trigger, 4px of padding around the rows, an 8px
 * radius and a subtle edge on the floating surface. It fades in from 98%
 * scale out of the side that touches the trigger, and plays that backwards
 * on close; Radix keeps it mounted until the closing animation ends.
 */
const contentClassName =
  "z-[110] box-border w-[var(--radix-select-trigger-width)] origin-[var(--radix-select-content-transform-origin)] rounded-[var(--newt-radius-md)] border border-solid border-newt-border-subtle bg-newt-bg-floating p-[var(--newt-space-1)] shadow-elevation-high data-[state=open]:animate-[newt-select-menu-in_var(--newt-duration-fast)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-select-menu-out_var(--newt-duration-fast)_var(--newt-ease-overlay)] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none"

const keyframes = `
@keyframes newt-select-menu-in { from { opacity: 0; transform: scale(0.98); } }
@keyframes newt-select-menu-out { to { opacity: 0; transform: scale(0.98); } }`

/*
 * A row is at least 40px tall, with 8px before the text and 4px after the
 * tick, so the label lines up with the text of the trigger. The highlight
 * arrives a little slower than it leaves, like a hover.
 */
const itemClassName =
  "group/item box-border flex min-h-newt-control-md cursor-pointer select-none items-center gap-[var(--newt-space-2)] rounded-[var(--newt-radius-sm)] py-[calc(var(--newt-space-1)-1px)] pe-[var(--newt-space-1)] ps-[var(--newt-space-2)] text-[length:var(--newt-font-size-md)] leading-[var(--newt-line-height-tight)] text-newt-text-secondary outline-none transition-colors duration-instant ease-newt-in motion-reduce:transition-none data-[state=checked]:text-newt-text-primary data-[highlighted]:bg-newt-bg-hover data-[highlighted]:text-newt-text-primary data-[highlighted]:duration-base data-[highlighted]:ease-newt-out data-[disabled]:cursor-not-allowed data-[disabled]:text-newt-text-muted data-[disabled]:opacity-50"

/*
 * Radix Select owns the behaviour: open state, Escape and outside press, focus
 * moving through the rows and back to the trigger, typeahead, and
 * collision-aware placement. Only the look, the option model and the cap are
 * newt/ui's.
 */
const SelectMenu = React.forwardRef<HTMLDivElement, SelectMenuProps>(
  (
    {
      className,
      options: given,
      variant = "settings",
      value,
      defaultValue,
      onValueChange,
      placeholder = "Make a selection",
      disabled = false,
      size,
      invalid,
      label,
      container,
      side = "bottom",
      align = "start",
      triggerClassName: triggerClassNameProp,
      contentClassName: contentClassNameProp,
      renderItem,
      renderItemDescription,
      ...props
    },
    ref
  ) => {
    /*
     * The cap is applied here rather than left to the caller: a row the
     * platform would reject should not be one the keyboard can reach.
     */
    const options = React.useMemo(
      () =>
        variant === "message" ? given.slice(0, SELECT_MENU_MAX_OPTIONS) : given,
      [given, variant]
    )

    const id = React.useId()

    /*
     * The selection is mirrored here because the trigger draws more than the
     * label of the chosen row: its icon and its note come from the option.
     */
    const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
    const selected = value ?? uncontrolled
    const selectedOption = options.find((option) => option.value === selected)

    /*
     * While the list is open, Radix hides everything outside it from assistive
     * technology, the trigger included. A hidden element that still takes Tab
     * is what an accessibility audit reports, so the trigger leaves the tab
     * order until the list closes. Focus is held in the list meanwhile, and it
     * returns to the trigger by script, which a negative tabindex allows.
     */
    const [open, setOpen] = React.useState(false)

    /* Inside a `Field`, the trigger is the field's control. */
    const wiring = useControlWiring({ invalid })
    /*
     * An `aria-label` wins over the field's visible `Label`, so inside a field
     * the default name stays off the trigger.
     */
    const triggerLabel = label ?? (wiring.inField ? undefined : DEFAULT_LABEL)

    return (
      <SelectPrimitive.Root
        /* An empty string is how Radix spells "nothing chosen". */
        value={selected ?? ""}
        onValueChange={(next) => {
          if (value === undefined) setUncontrolled(next)
          onValueChange?.(next)
        }}
        onOpenChange={setOpen}
        disabled={disabled}
      >
        <div
          ref={ref}
          className={cn("relative w-full max-w-[400px]", className)}
          {...props}
        >
          <style>{keyframes}</style>
          <SelectPrimitive.Trigger
            data-slot="select-menu-trigger"
            id={wiring.id}
            aria-label={triggerLabel}
            aria-invalid={wiring.ariaInvalid}
            aria-describedby={wiring.describedBy}
            data-invalid={wiring.invalid || undefined}
            tabIndex={open ? -1 : undefined}
            className={cn(
              controlVariants({ size }),
              triggerClassName,
              triggerClassNameProp
            )}
          >
            <span className="flex min-w-0 flex-1 items-center gap-[var(--newt-space-2)]">
              {/* An icon wins over an emoji when an option carries both. */}
              {selectedOption?.icon || selectedOption?.emoji ? (
                <span
                  aria-hidden="true"
                  className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-base leading-none text-newt-text-secondary"
                >
                  {selectedOption.icon || selectedOption.emoji}
                </span>
              ) : null}
              <span
                className={cn(
                  "truncate",
                  !selectedOption && "text-newt-text-muted"
                )}
              >
                {selectedOption?.label ?? placeholder}
              </span>
              {selectedOption?.note ? (
                <span className="truncate text-newt-text-muted">
                  {selectedOption.note}
                </span>
              ) : null}
            </span>
            {/* Points down when closed, flips when the listbox opens. */}
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              focusable="false"
              className="size-[var(--newt-space-5)] shrink-0 text-newt-text-primary transition-transform duration-slow ease-newt-out motion-reduce:transition-none group-data-[state=open]:rotate-180"
            >
              <path
                fill="currentColor"
                d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"
              />
            </svg>
          </SelectPrimitive.Trigger>
        </div>

        <SelectPrimitive.Portal container={container}>
          <SelectPrimitive.Content
            data-slot="select-menu-content"
            position="popper"
            side={side}
            align={align}
            sideOffset={4}
            aria-label={label ?? DEFAULT_LABEL}
            className={cn(contentClassName, contentClassNameProp)}
          >
            <SelectPrimitive.Viewport
              className={cn(
                /*
                 * A message select shows its scrollbar: the list is capped, so
                 * the bar is what says there is more of it below the fold.
                 * Radix hides the viewport's scrollbar with an attribute
                 * selector, so the two rules that bring it back repeat that
                 * attribute to outrank it.
                 */
                variant === "message"
                  ? cn(
                      "max-h-[300px]",
                      "[&[data-radix-select-viewport]]:[scrollbar-width:thin] [scrollbar-color:var(--newt-bg-active)_transparent]",
                      "[&[data-radix-select-viewport]::-webkit-scrollbar]:block [&::-webkit-scrollbar]:w-2",
                      "[&::-webkit-scrollbar-track]:bg-transparent",
                      "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-newt-bg-active [&::-webkit-scrollbar-thumb]:bg-clip-padding",
                      "[&::-webkit-scrollbar-thumb:hover]:bg-newt-text-muted [&::-webkit-scrollbar-thumb:hover]:bg-clip-padding"
                    )
                  : "max-h-80"
              )}
            >
              {options.map((option, index) => {
                const descriptionId = `${id}-description-${index}`
                const state = { index, selected: option.value === selected }
                return (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    /* Typeahead matches the label, not the description. */
                    textValue={option.label}
                    aria-describedby={
                      option.description && !renderItem
                        ? descriptionId
                        : undefined
                    }
                    className={itemClassName}
                  >
                    {renderItem ? (
                      /*
                       * A row drawn by the caller is the option's name as a
                       * whole: the text of everything in it, with no
                       * description id left dangling.
                       */
                      <SelectPrimitive.ItemText asChild>
                        <div className="flex min-w-0 flex-1 items-center gap-[var(--newt-space-2)]">
                          {renderItem(option, state)}
                        </div>
                      </SelectPrimitive.ItemText>
                    ) : (
                      <>
                        {option.icon || option.emoji ? (
                          <span
                            aria-hidden="true"
                            className="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-base leading-none text-newt-text-secondary"
                          >
                            {option.icon || option.emoji}
                          </span>
                        ) : null}
                        <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                          <SelectPrimitive.ItemText className="truncate">
                            {option.label}
                          </SelectPrimitive.ItemText>
                          {option.description ? (
                            <span
                              id={descriptionId}
                              className="truncate text-[length:var(--newt-font-size-xs)] text-newt-text-muted"
                            >
                              {renderItemDescription
                                ? renderItemDescription(option, state)
                                : option.description}
                            </span>
                          ) : null}
                        </span>
                      </>
                    )}
                    {/*
                     * Only the settings menu ticks a row. In a message the
                     * choice is submitted rather than kept, so there is no
                     * standing selection for a tick to be about.
                     */}
                    {variant === "settings" ? (
                      <SelectPrimitive.ItemIndicator className="ms-auto flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--newt-radius-full)] bg-newt-brand text-newt-on-accent">
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5">
                          <path
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m6 12.5 4 4 8-9"
                          />
                        </svg>
                      </SelectPrimitive.ItemIndicator>
                    ) : null}
                  </SelectPrimitive.Item>
                )
              })}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    )
  }
)
SelectMenu.displayName = "SelectMenu"

export { SelectMenu }
