"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Checkbox } from "@/registry/bases/newt/ui/form-fields"

/*
 * Several answers out of a visible list, where a radio group takes one. The
 * group owns the set of chosen values; each row is the form-fields
 * `Checkbox`, a Radix Checkbox that owns the role, the space bar and the
 * hidden input a form reads.
 */
interface CheckboxGroupContextValue {
  readonly values: readonly string[]
  readonly toggle: (value: string) => void
  readonly name: string | undefined
  readonly disabled: boolean
}

const CheckboxGroupContext =
  React.createContext<CheckboxGroupContextValue | null>(null)

function useCheckboxGroup(component: string): CheckboxGroupContextValue {
  const context = React.useContext(CheckboxGroupContext)
  if (context === null) {
    throw new Error(`<${component}> must be used inside a <CheckboxGroup>.`)
  }
  return context
}

export interface CheckboxGroupProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onChange" | "defaultValue"
> {
  /** Controlled selection. Leave undefined to let the group own it. */
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (value: readonly string[]) => void
  /** Accessible name for the group. */
  label?: string
  /** Shared `name` of the rows. A form then receives one entry per checked row. */
  name?: string
  /** Disables every row. */
  disabled?: boolean
}

const CheckboxGroup = React.forwardRef<HTMLDivElement, CheckboxGroupProps>(
  (
    {
      className,
      value,
      defaultValue = [],
      onValueChange,
      label,
      name,
      disabled = false,
      children,
      ...props
    },
    ref
  ) => {
    const [internal, setInternal] =
      React.useState<readonly string[]>(defaultValue)
    const isControlled = value !== undefined
    const current = isControlled ? value : internal

    const toggle = React.useCallback(
      (option: string) => {
        const next = current.includes(option)
          ? current.filter((each) => each !== option)
          : [...current, option]
        if (!isControlled) setInternal(next)
        onValueChange?.(next)
      },
      [current, isControlled, onValueChange]
    )

    const context = React.useMemo<CheckboxGroupContextValue>(
      () => ({ values: current, toggle, name, disabled }),
      [current, toggle, name, disabled]
    )

    return (
      <CheckboxGroupContext.Provider value={context}>
        <div
          ref={ref}
          role="group"
          aria-label={label}
          className={cn("flex flex-col gap-[var(--newt-space-3)]", className)}
          {...props}
        >
          {children}
        </div>
      </CheckboxGroupContext.Provider>
    )
  }
)
CheckboxGroup.displayName = "CheckboxGroup"

/** What a row shows: ticked, clear, or a mix of the rows it stands for. */
export type CheckboxOptionChecked = boolean | "indeterminate"

type CheckboxOptionBaseProps = Omit<
  React.ComponentPropsWithoutRef<typeof Checkbox>,
  "checked" | "defaultChecked" | "onCheckedChange" | "value" | "name"
> & {
  /** The quieter line under the label, linked with `aria-describedby`. */
  description?: React.ReactNode
}

export type CheckboxOptionProps = CheckboxOptionBaseProps &
  (
    | {
        /** What this row stands for in the group's value. */
        value: string
        checked?: never
        onCheckedChange?: never
      }
    | {
        /**
         * Submitted under the group's `name` while the row is ticked. A row
         * with `checked` stays out of the group's value.
         */
        value?: string
        /**
         * Sets the row's state yourself instead of the group. Pass
         * `"indeterminate"` for a row that stands for others of which only
         * some are ticked: it draws a dash and reads as mixed.
         */
        checked: CheckboxOptionChecked
        /** Called with the state a press asks for. */
        onCheckedChange?: (checked: boolean) => void
      }
  )

/* Each id once, in order: the caller's first, then the row's description. */
function joinIds(...lists: readonly (string | undefined)[]) {
  const ids = [
    ...new Set(lists.flatMap((list) => (list ?? "").split(/\s+/))),
  ].filter((entry) => entry !== "")
  return ids.length > 0 ? ids.join(" ") : undefined
}

const CheckboxOption = React.forwardRef<
  React.ComponentRef<typeof Checkbox>,
  CheckboxOptionProps
>(
  (
    {
      className,
      value,
      checked: checkedProp,
      onCheckedChange,
      description,
      disabled,
      children,
      "aria-describedby": describedBy,
      ...props
    },
    ref
  ) => {
    const group = useCheckboxGroup("CheckboxOption")
    const id = React.useId()
    const labelId = `${id}-label`
    const descriptionId = `${id}-description`
    const isDisabled = group.disabled || disabled === true
    const checked =
      checkedProp ?? (value !== undefined && group.values.includes(value))
    const hasDescription = description !== undefined && description !== null

    return (
      /*
       * The label wraps the box, so a press on the label or the description
       * reaches it. `aria-labelledby` keeps the name to the label line: the
       * description is linked as the description, not read as part of it.
       */
      <label
        className={cn(
          "flex min-w-0 items-start gap-[var(--newt-space-3)]",
          isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          className
        )}
      >
        <Checkbox
          ref={ref}
          name={value === undefined ? undefined : group.name}
          value={value}
          checked={checked}
          disabled={isDisabled}
          aria-labelledby={labelId}
          aria-describedby={joinIds(
            describedBy,
            hasDescription ? descriptionId : undefined
          )}
          onCheckedChange={(next) => {
            if (checkedProp !== undefined) onCheckedChange?.(next === true)
            else if (value !== undefined) group.toggle(value)
          }}
          /*
           * The row carries the dimming, not the box as well. A hovered
           * label also hovers the control it labels, so the box lights up
           * from anywhere on the row with the Checkbox's own hover rules.
           */
          className="disabled:opacity-100"
          /*
           * Its own id, unless you pass one: inside a `Field`, a `Checkbox`
           * would otherwise take the field's id, the same for every row.
           */
          id={`${id}-control`}
          {...props}
        />
        <span className="flex min-w-0 flex-col gap-[2px] [overflow-wrap:anywhere]">
          <span
            id={labelId}
            className="text-[length:var(--newt-font-size-sm)] font-[number:var(--newt-font-weight-medium)] leading-[20px] text-newt-text-primary"
          >
            {children}
          </span>
          {hasDescription ? (
            <span
              id={descriptionId}
              className="text-[length:var(--newt-font-size-xs)] font-[number:var(--newt-font-weight-normal)] leading-[16px] text-newt-text-muted"
            >
              {description}
            </span>
          ) : null}
        </span>
      </label>
    )
  }
)
CheckboxOption.displayName = "CheckboxOption"

export { CheckboxGroup, CheckboxOption }
