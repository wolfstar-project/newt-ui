import { cva, type VariantProps } from "class-variance-authority"
import type { ComputedRef, InjectionKey } from "vue"

export { default as ToastProvider } from "./ToastProvider.vue"
export { default as ToastViewport } from "./ToastViewport.vue"
export { default as Toast } from "./Toast.vue"
export { default as ToastIcon } from "./ToastIcon.vue"
export { default as ToastContent } from "./ToastContent.vue"
export { default as ToastTitle } from "./ToastTitle.vue"
export { default as ToastDescription } from "./ToastDescription.vue"
export { default as ToastAction } from "./ToastAction.vue"
export { default as ToastClose } from "./ToastClose.vue"

/*
 * A floating surface at most 280px wide; long text wraps inside it. The
 * enter animation fades in and slides from `--newt-toast-slide`, which the
 * viewport sets, in `--newt-duration-slow`; the exit plays it backwards in
 * `--newt-duration-fast`, and the primitive keeps the toast mounted until it
 * ends. Both animate `translate`, so a swipe owns `transform` and works
 * during the enter animation too. Reduced motion turns both off.
 */
export const toastVariants = cva(
  [
    "box-border flex w-fit max-w-[min(280px,100%)] items-start gap-[var(--newt-space-2)] rounded-[var(--newt-radius-lg)] bg-newt-bg-floating p-[var(--newt-space-3)] font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-sm)] leading-[18px] text-newt-text-primary [overflow-wrap:anywhere] shadow-[inset_0_0_0_1px_var(--newt-border-subtle),var(--newt-shadow-elevation-high)]",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring",
    "data-[state=open]:animate-[newt-toast-in_var(--newt-duration-slow)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-toast-out_var(--newt-duration-fast)_var(--newt-ease-in)_forwards] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none",
    /* The toast follows the pointer while it is swiped away. */
    "data-[swipe=move]:[transform:translate(var(--reka-toast-swipe-move-x,0),var(--reka-toast-swipe-move-y,0))] data-[swipe=cancel]:[transform:none] data-[swipe=cancel]:transition-[transform] data-[swipe=cancel]:duration-fast data-[swipe=cancel]:ease-newt motion-reduce:data-[swipe=cancel]:transition-none data-[swipe=end]:[transform:translate(var(--reka-toast-swipe-end-x,0),var(--reka-toast-swipe-end-y,0))]",
  ],
  {
    variants: {
      variant: {
        info: "",
        success: "",
        warning: "",
        danger: "",
      },
    },
    defaultVariants: {
      variant: "success",
    },
  }
)

/*
 * The icon colour of each variant reaches 3:1 on the floating surface. Danger
 * takes the danger text colour: the danger fill is too dark on that surface.
 */
export const toastIconVariants = cva(
  "flex size-[18px] shrink-0 [&>svg]:size-full",
  {
    variants: {
      variant: {
        info: "text-newt-text-link",
        success: "text-newt-online",
        warning: "text-newt-idle",
        danger: "text-newt-text-danger",
      },
    },
    defaultVariants: {
      variant: "success",
    },
  }
)

export type ToastVariants = VariantProps<typeof toastVariants>
export type ToastVariant = NonNullable<ToastVariants["variant"]>

/* Each glyph on a 24px grid: the outline first, then the marks inside. */
const RING = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z"
export const toastGlyphs = {
  info: [RING, "M12 11v5", "M12 8h.01"],
  success: [RING, "M8.5 12.5l2.5 2.5l4.5-5"],
  warning: ["M12 4L21 19.5H3Z", "M12 10v4", "M12 16.8h.01"],
  danger: [RING, "M9.5 9.5l5 5", "M14.5 9.5l-5 5"],
} satisfies Record<ToastVariant, readonly string[]>
export const toastCloseGlyph = ["M7 7l10 10", "M17 7L7 17"]

/*
 * How the variant is announced. Reka reads a `foreground` toast through an
 * assertive live region, which interrupts the screen reader, and a
 * `background` one politely. Only a danger toast is urgent.
 */
export const toastAnnouncement = (variant: ToastVariant) =>
  variant === "danger" ? "foreground" : "background"

/* The variant of the enclosing toast, which picks the icon's colour and glyph. */
export interface ToastContext {
  variant: ComputedRef<ToastVariant>
}

export const TOAST_INJECTION_KEY: InjectionKey<ToastContext> =
  Symbol("newt-toast")
