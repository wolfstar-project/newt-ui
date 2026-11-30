"use client"

import { cva, type VariantProps } from "class-variance-authority"
import {
  Checkbox as CheckboxPrimitive,
  Label as LabelPrimitive,
  Switch as SwitchPrimitive,
} from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * A field shares one set of ids with the parts inside it. The control takes
 * `controlId`, the label points at it, and each help line registers the id
 * it renders with, so the control's `aria-describedby` names only the lines
 * that exist.
 */
type HelpKind = "description" | "error"

interface FieldContextValue {
  controlId: string
  descriptionId: string
  errorId: string
  invalid: boolean
  registered: Readonly<Record<HelpKind, string | undefined>>
  register: (kind: HelpKind, id: string) => () => void
}

const FieldContext = React.createContext<FieldContextValue | null>(null)

export interface FieldProps extends React.ComponentProps<"div"> {
  /**
   * Marks the whole field as failing validation. The controls inside it read
   * it, set `aria-invalid` and take the danger edge, so one prop restyles the
   * group rather than each control being told separately.
   */
  invalid?: boolean
}

const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ className, invalid = false, ...props }, ref) => {
    const baseId = React.useId()
    const [registered, setRegistered] = React.useState<
      Record<HelpKind, string | undefined>
    >({
      description: undefined,
      error: undefined,
    })

    const register = React.useCallback((kind: HelpKind, id: string) => {
      setRegistered((current) => ({ ...current, [kind]: id }))
      return () =>
        setRegistered((current) =>
          current[kind] === id ? { ...current, [kind]: undefined } : current
        )
    }, [])

    const value = React.useMemo<FieldContextValue>(
      () => ({
        controlId: `${baseId}-control`,
        descriptionId: `${baseId}-description`,
        errorId: `${baseId}-error`,
        invalid,
        registered,
        register,
      }),
      [baseId, invalid, registered, register]
    )

    return (
      <FieldContext.Provider value={value}>
        <div
          ref={ref}
          data-invalid={invalid || undefined}
          className={cn(
            "group/field flex min-w-0 flex-col gap-[var(--newt-space-2)]",
            className
          )}
          {...props}
        />
      </FieldContext.Provider>
    )
  }
)
Field.displayName = "Field"

interface ControlWiringInput {
  id?: string
  invalid?: boolean
  "aria-describedby"?: string
  "aria-invalid"?: React.AriaAttributes["aria-invalid"]
}

/*
 * What a control inside a field sets on its native element: the field's id
 * unless the caller gave one, the description, the error while invalid, and
 * `aria-invalid` when the control or its field says so. Exported for the
 * registry controls that sit in a field without being one of these, such as
 * `SelectMenu`.
 */
function useControlWiring({
  id,
  invalid,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
}: ControlWiringInput) {
  const field = React.useContext(FieldContext)
  const isInvalid =
    invalid ??
    (ariaInvalid === true || ariaInvalid === "true" || field?.invalid === true)
  /*
   * Each id once, in order: the caller's first, then the field's. A form
   * library may pass the id a help line also registers.
   */
  const ids = [
    ...new Set(
      [
        ...(describedBy ?? "").split(/\s+/),
        field?.registered.description,
        isInvalid ? field?.registered.error : undefined,
      ].filter((value): value is string => Boolean(value))
    ),
  ]
  /* `"grammar"` and `"spelling"` reach the element unchanged. */
  const passThrough =
    ariaInvalid === "grammar" || ariaInvalid === "spelling"
      ? ariaInvalid
      : undefined

  return {
    id: id ?? field?.controlId,
    /* A field's `Label` names its control, so the control needs no other name. */
    inField: field !== null,
    invalid: isInvalid,
    ariaInvalid: isInvalid ? true : passThrough,
    describedBy: ids.length > 0 ? ids.join(" ") : undefined,
  }
}

/*
 * Radix Label is a native `<label>` that does not select its text on a
 * double press, so a quick second press on it only reaches the control.
 * Inside a field it points at the field's control unless given `htmlFor`.
 */
const Label = React.forwardRef<
  React.ComponentRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, htmlFor, ...props }, ref) => {
  const field = React.useContext(FieldContext)
  return (
    <LabelPrimitive.Root
      ref={ref}
      htmlFor={htmlFor ?? field?.controlId}
      className={cn(
        "font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-md)] font-[number:var(--newt-font-weight-medium)] leading-[var(--newt-line-height-tight)] text-newt-text-primary",
        className
      )}
      {...props}
    />
  )
})
Label.displayName = "Label"

/*
 * The box every text control shares. Leaving a hover is quick, arriving a
 * little slower. Focus draws a 2px ring inside the edge, so it never
 * overlaps a neighbour; an invalid control keeps the danger colour for the
 * edge, the hover and the ring alike.
 */
const controlBoxClassName =
  "box-border w-full rounded-[var(--newt-radius-md)] border border-solid border-newt-border bg-newt-bg-input font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-md)] font-[number:var(--newt-font-weight-normal)] text-newt-text-primary transition-[border-color,outline-color] duration-instant ease-newt-in hover:duration-base hover:ease-newt-out motion-reduce:transition-none [&:not([data-invalid]):not([data-disabled]):not(:disabled):not(:has(>input:disabled,>select:disabled)):not(:focus-within):hover]:border-newt-border-strong focus-within:border-newt-focus-ring focus-within:outline focus-within:outline-2 focus-within:outline-offset-[-2px] focus-within:outline-newt-focus-ring data-[invalid]:border-newt-text-danger data-[invalid]:focus-within:border-newt-text-danger data-[invalid]:focus-within:outline-newt-text-danger data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 disabled:cursor-not-allowed disabled:opacity-50 [&:has(>input:disabled,>select:disabled)]:cursor-not-allowed [&:has(>input:disabled,>select:disabled)]:opacity-50 leading-[var(--newt-line-height-tight)]"

const controlVariants = cva(
  cn(controlBoxClassName, "relative flex items-center"),
  {
    variants: {
      size: {
        sm: "h-newt-control-sm",
        md: "h-newt-control-md",
      },
    },
    defaultVariants: { size: "md" },
  }
)

/* The native element inside the box: bare, filling it, inheriting its text. */
const bareControlClassName =
  "h-full min-w-0 flex-1 border-0 bg-transparent py-0 text-inherit tracking-[inherit] outline-none [font:inherit] placeholder:text-newt-text-muted disabled:cursor-not-allowed"

const accessoryClassName =
  "flex aspect-square h-[calc(100%_-_2_*_var(--newt-space-1))] shrink-0 items-center justify-center rounded-[var(--newt-radius-sm)] text-newt-text-secondary"

type ControlSize = NonNullable<VariantProps<typeof controlVariants>["size"]>

export interface InputProps extends Omit<
  React.ComponentProps<"input">,
  "size"
> {
  /** `md` is 40px tall, `sm` 32px. */
  size?: ControlSize
  /**
   * Marks the input as failing validation: sets `aria-invalid` and the
   * danger edge. Inside a `Field`, the field's `invalid` applies when this
   * is left undefined.
   */
  invalid?: boolean
  /** Content before the text, such as an icon, in a square slot. */
  leading?: React.ReactNode
  /** Content after the text, such as an icon or a unit, in a square slot. */
  trailing?: React.ReactNode
}

/*
 * The box is a wrapper, so it can hold the accessories; `className` lands on
 * it, and `ref` and every other prop on the native `<input>`.
 */
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      size,
      invalid,
      leading,
      trailing,
      id,
      disabled,
      hidden,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const wiring = useControlWiring({
      id,
      invalid,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    })
    /* A hidden input holds a form value and draws nothing, so it has no box. */
    if (type === "hidden") {
      return (
        <input ref={ref} type="hidden" id={id} disabled={disabled} {...props} />
      )
    }
    const hasLeading = leading !== undefined && leading !== null
    const hasTrailing = trailing !== undefined && trailing !== null

    return (
      <div
        hidden={hidden}
        data-invalid={wiring.invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn(
          controlVariants({ size }),
          "cursor-text",
          /*
           * Tailwind v3's preflight hides `[hidden]` without `!important`,
           * so the box's `flex` would win; `hidden` replaces it.
           */
          hidden && "hidden",
          hasLeading && "ps-[var(--newt-space-1)]",
          hasTrailing && "pe-[var(--newt-space-1)]",
          className
        )}
      >
        {hasLeading ? (
          <span data-slot="leading" className={accessoryClassName}>
            {leading}
          </span>
        ) : null}
        <input
          ref={ref}
          type={type}
          id={wiring.id}
          disabled={disabled}
          aria-invalid={wiring.ariaInvalid}
          aria-describedby={wiring.describedBy}
          className={cn(
            bareControlClassName,
            hasLeading ? "ps-0" : "ps-[var(--newt-space-3)]",
            hasTrailing ? "pe-0" : "pe-[var(--newt-space-3)]"
          )}
          {...props}
        />
        {hasTrailing ? (
          <span data-slot="trailing" className={accessoryClassName}>
            {trailing}
          </span>
        ) : null}
      </div>
    )
  }
)
Input.displayName = "Input"

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  /**
   * Marks the textarea as failing validation. Inside a `Field`, the field's
   * `invalid` applies when this is left undefined.
   */
  invalid?: boolean
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      invalid,
      id,
      disabled,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) => {
    const wiring = useControlWiring({
      id,
      invalid,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    })
    return (
      <textarea
        ref={ref}
        id={wiring.id}
        disabled={disabled}
        aria-invalid={wiring.ariaInvalid}
        aria-describedby={wiring.describedBy}
        data-invalid={wiring.invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn(
          controlBoxClassName,
          "block min-h-[80px] resize-y p-[var(--newt-space-3)] placeholder:text-newt-text-muted",
          /* `block` beats Tailwind v3's preflight `[hidden]`; `hidden` replaces it. */
          props.hidden && "hidden",
          className
        )}
        {...props}
      />
    )
  }
)
Textarea.displayName = "Textarea"

export interface SelectProps extends Omit<
  React.ComponentProps<"select">,
  "size"
> {
  /** `md` is 40px tall, `sm` 32px. */
  size?: ControlSize
  /**
   * Marks the select as failing validation. Inside a `Field`, the field's
   * `invalid` applies when this is left undefined.
   */
  invalid?: boolean
}

/*
 * The browser's own `<select>`, its arrow replaced by a 20px chevron. Like
 * `Input`, the box is a wrapper: `className` lands on it, the rest on the
 * native element.
 */
const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      size,
      invalid,
      id,
      disabled,
      hidden,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
      children,
      ...props
    },
    ref
  ) => {
    const wiring = useControlWiring({
      id,
      invalid,
      "aria-describedby": ariaDescribedBy,
      "aria-invalid": ariaInvalid,
    })
    return (
      <div
        hidden={hidden}
        data-invalid={wiring.invalid || undefined}
        data-disabled={disabled || undefined}
        className={cn(controlVariants({ size }), hidden && "hidden", className)}
      >
        <select
          ref={ref}
          id={wiring.id}
          disabled={disabled}
          aria-invalid={wiring.ariaInvalid}
          aria-describedby={wiring.describedBy}
          className={cn(
            bareControlClassName,
            "w-full cursor-pointer appearance-none ps-[var(--newt-space-3)] pe-[calc(var(--newt-space-3)_+_var(--newt-space-5)_+_var(--newt-space-1))] [&>option]:bg-newt-bg-floating"
          )}
          {...props}
        >
          {children}
        </select>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="pointer-events-none absolute end-[calc(var(--newt-space-3)-1px)] top-1/2 size-[var(--newt-space-5)] -translate-y-1/2 text-newt-text-primary"
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </div>
    )
  }
)
Select.displayName = "Select"

export interface FieldHelpProps extends React.ComponentProps<"span"> {
  /**
   * `help` is the field's description; `error` colours the text and
   * announces it, because a validation message that appears after a submit
   * is useless to a reader who never sees it. Inside a `Field`, the control
   * lists the description in its `aria-describedby`, and the error while the
   * control is invalid.
   */
  variant?: "help" | "error"
}

const FieldHelp = React.forwardRef<HTMLSpanElement, FieldHelpProps>(
  ({ className, variant = "help", id, ...props }, ref) => {
    const field = React.useContext(FieldContext)
    const kind: HelpKind = variant === "error" ? "error" : "description"
    const ownId =
      id ?? (kind === "error" ? field?.errorId : field?.descriptionId)
    const register = field?.register

    React.useEffect(() => {
      if (!register || !ownId) return undefined
      return register(kind, ownId)
    }, [register, kind, ownId])

    return (
      <span
        ref={ref}
        id={ownId}
        role={variant === "error" ? "alert" : undefined}
        className={cn(
          "text-[length:var(--newt-font-size-xs)] font-[number:var(--newt-font-weight-normal)] leading-[var(--newt-line-height-tight)]",
          variant === "error"
            ? "text-newt-text-danger"
            : "text-newt-text-secondary",
          field && "-mt-[var(--newt-space-1)]",
          className
        )}
        {...props}
      />
    )
  }
)
FieldHelp.displayName = "FieldHelp"

/*
 * Radix owns the behaviour of the two toggles: the role, the checked state,
 * the space bar and the hidden input a form reads when they carry a `name`.
 *
 * Switch: 48 x 24px, a 16px thumb 3px inside the border, 24px of travel
 * times the writing direction.
 */
const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>
>(({ className, id, ...props }, ref) => {
  /* Inside a `Field`, it takes the id the field's `Label` points at. */
  const field = React.useContext(FieldContext)
  return (
    <SwitchPrimitive.Root
      ref={ref}
      id={id ?? field?.controlId}
      className={cn(
        "relative box-border inline-flex h-newt-control-xs w-[calc(2*var(--newt-control-xs))] shrink-0 cursor-pointer rounded-[var(--newt-radius-full)] border border-solid border-newt-border bg-newt-bg-input p-0 transition-[background-color,border-color] duration-base ease-newt-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none enabled:hover:border-newt-border-strong",
        "data-[state=checked]:border-newt-border-subtle data-[state=checked]:bg-newt-brand enabled:data-[state=checked]:hover:border-newt-border-subtle enabled:data-[state=checked]:hover:bg-newt-brand-hover",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="absolute start-[3px] top-[3px] size-[var(--newt-space-4)] rounded-[var(--newt-radius-full)] bg-newt-text-secondary transition-[transform,background-color] duration-base ease-newt-out motion-reduce:transition-none data-[state=checked]:translate-x-[calc(var(--newt-dir)*var(--newt-space-6))] data-[state=checked]:bg-newt-on-accent" />
    </SwitchPrimitive.Root>
  )
})
Switch.displayName = "Switch"

/*
 * The tick and the dash are drawn along their length. Each path carries
 * `pathLength="1"`: a dash of 1 covers it, and an offset of 1.25 parks it in
 * the gap of 2, so a round cap leaves no dot. The mark draws in over
 * `--newt-duration-fast` and leaves over `--newt-duration-instant`.
 */
const checkboxMarkClassName =
  "[stroke-dasharray:1_2] [stroke-dashoffset:1.25] transition-[stroke-dashoffset] duration-instant ease-newt-in motion-reduce:transition-none"

/* Checkbox: a 20px box, a 14px tick, a dash for the mixed state. */
const Checkbox = React.forwardRef<
  React.ComponentRef<typeof CheckboxPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>
>(({ className, id, ...props }, ref) => {
  /* Inside a `Field`, it takes the id the field's `Label` points at. */
  const field = React.useContext(FieldContext)
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      id={id ?? field?.controlId}
      className={cn(
        "group box-border inline-flex size-[var(--newt-space-5)] shrink-0 cursor-pointer items-center justify-center rounded-[var(--newt-radius-sm)] border border-solid border-newt-border-strong bg-newt-bg-input p-0 text-newt-on-accent transition-[background-color,border-color] duration-instant ease-newt-in hover:duration-base hover:ease-newt-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none enabled:hover:border-newt-text-muted",
        "data-[state=checked]:border-newt-border-subtle data-[state=checked]:bg-newt-brand data-[state=indeterminate]:border-newt-border-subtle data-[state=indeterminate]:bg-newt-brand enabled:data-[state=checked]:hover:border-newt-border-subtle enabled:data-[state=checked]:hover:bg-newt-brand-hover enabled:data-[state=indeterminate]:hover:border-newt-border-subtle enabled:data-[state=indeterminate]:hover:bg-newt-brand-hover",
        className
      )}
      {...props}
    >
      {/* Mounted in every state, so the mark can draw in and out. */}
      <CheckboxPrimitive.Indicator forceMount className="flex">
        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="overflow-visible"
        >
          {/* A mixed state draws a dash, so a partial group does not read as full. */}
          <path
            className={cn(
              checkboxMarkClassName,
              "group-data-[state=checked]:duration-fast group-data-[state=checked]:ease-newt-out group-data-[state=checked]:[stroke-dashoffset:0]"
            )}
            d="M3 8.5 6.5 12 13 4.5"
            pathLength={1}
          />
          <path
            className={cn(
              checkboxMarkClassName,
              "group-data-[state=indeterminate]:duration-fast group-data-[state=indeterminate]:ease-newt-out group-data-[state=indeterminate]:[stroke-dashoffset:0]"
            )}
            d="M4 8h8"
            pathLength={1}
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
})
Checkbox.displayName = "Checkbox"

export {
  Field,
  Label,
  Input,
  Textarea,
  Select,
  FieldHelp,
  Switch,
  Checkbox,
  controlVariants,
  useControlWiring,
}
