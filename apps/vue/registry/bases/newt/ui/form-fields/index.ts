import { cva, type VariantProps } from "class-variance-authority"
import { inject, type InjectionKey, type Ref } from "vue"

export { default as Field } from "./Field.vue"
export { default as Label } from "./Label.vue"
export { default as Input } from "./Input.vue"
export { default as Textarea } from "./Textarea.vue"
export { default as Select } from "./Select.vue"
export { default as FieldHelp } from "./FieldHelp.vue"
export { default as Switch } from "./Switch.vue"
export { default as Checkbox } from "./Checkbox.vue"

/*
 * A field shares one set of ids with the parts inside it. The control takes
 * `controlId`, the label points at it, and each help line registers the id
 * it renders with, so the control's `aria-describedby` names only the lines
 * that exist.
 */
export type HelpKind = "description" | "error"

export interface FieldContext {
  controlId: string
  descriptionId: string
  errorId: string
  invalid: Readonly<Ref<boolean>>
  registered: Readonly<Record<HelpKind, string | undefined>>
  register: (kind: HelpKind, id: string) => () => void
}

export const fieldContextKey: InjectionKey<FieldContext> = Symbol("newt-field")

export function useFieldContext(): FieldContext | undefined {
  return inject(fieldContextKey, undefined)
}

export type AriaInvalid = boolean | "true" | "false" | "grammar" | "spelling"

interface ControlWiringInput {
  id?: string
  invalid?: boolean
  describedBy?: string
  ariaInvalid?: AriaInvalid
}

/*
 * What a control inside a field sets on its native element: the field's id
 * unless the caller gave one, the description, the error while invalid, and
 * `aria-invalid` when the control or its field says so. Also used by the
 * registry controls that sit in a field without being one of these, such as
 * `SelectMenu`.
 */
export function controlWiring(
  field: FieldContext | undefined,
  { id, invalid, describedBy, ariaInvalid }: ControlWiringInput
) {
  const isInvalid =
    invalid ??
    (ariaInvalid === true ||
      ariaInvalid === "true" ||
      field?.invalid.value === true)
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
    invalid: isInvalid,
    ariaInvalid: isInvalid ? true : passThrough,
    describedBy: ids.length > 0 ? ids.join(" ") : undefined,
  }
}

/*
 * The box every text control shares. Leaving a hover is quick, arriving a
 * little slower. Focus draws a 2px ring inside the edge, so it never
 * overlaps a neighbour; an invalid control keeps the danger colour for the
 * edge, the hover and the ring alike.
 */
export const controlBoxClassName =
  "box-border w-full rounded-[var(--newt-radius-md)] border border-solid border-newt-border bg-newt-bg-input font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-md)] font-[number:var(--newt-font-weight-normal)] text-newt-text-primary transition-[border-color,outline-color] duration-instant ease-newt-in hover:duration-base hover:ease-newt-out motion-reduce:transition-none [&:not([data-invalid]):not([data-disabled]):not(:disabled):not(:has(>input:disabled,>select:disabled)):not(:focus-within):hover]:border-newt-border-strong focus-within:border-newt-focus-ring focus-within:outline focus-within:outline-2 focus-within:outline-offset-[-2px] focus-within:outline-newt-focus-ring data-[invalid]:border-newt-text-danger data-[invalid]:focus-within:border-newt-text-danger data-[invalid]:focus-within:outline-newt-text-danger data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 disabled:cursor-not-allowed disabled:opacity-50 [&:has(>input:disabled,>select:disabled)]:cursor-not-allowed [&:has(>input:disabled,>select:disabled)]:opacity-50 leading-[var(--newt-line-height-tight)]"

export const controlVariants = cva(
  `${controlBoxClassName} relative flex items-center`,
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

export type ControlVariants = VariantProps<typeof controlVariants>

/* The native element inside the box: bare, filling it, inheriting its text. */
export const bareControlClassName =
  "h-full min-w-0 flex-1 border-0 bg-transparent py-0 text-inherit tracking-[inherit] outline-none [font:inherit] placeholder:text-newt-text-muted disabled:cursor-not-allowed"

export const accessoryClassName =
  "flex aspect-square h-[calc(100%_-_2_*_var(--newt-space-1))] shrink-0 items-center justify-center rounded-[var(--newt-radius-sm)] text-newt-text-secondary"
