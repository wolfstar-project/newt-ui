"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Toast as ToastPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/bases/newt/ui/button"

/*
 * A floating surface at most 280px wide; long text wraps inside it. The
 * enter animation fades in and slides from `--newt-toast-slide`, which the
 * viewport sets, in `--newt-duration-slow`; the exit plays it backwards in
 * `--newt-duration-fast`, and the primitive keeps the toast mounted until it
 * ends. Both animate `translate`, so a swipe owns `transform` and works
 * during the enter animation too. Reduced motion turns both off.
 */
const toastVariants = cva(
  [
    "box-border flex w-fit max-w-[min(280px,100%)] items-start gap-[var(--newt-space-2)] rounded-[var(--newt-radius-lg)] bg-newt-bg-floating p-[var(--newt-space-3)] font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-sm)] leading-[18px] text-newt-text-primary [overflow-wrap:anywhere] shadow-[inset_0_0_0_1px_var(--newt-border-subtle),var(--newt-shadow-elevation-high)]",
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring",
    "data-[state=open]:animate-[newt-toast-in_var(--newt-duration-slow)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-toast-out_var(--newt-duration-fast)_var(--newt-ease-in)_forwards] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none",
    /* The toast follows the pointer while it is swiped away. */
    "data-[swipe=move]:[transform:translate(var(--radix-toast-swipe-move-x,0),var(--radix-toast-swipe-move-y,0))] data-[swipe=cancel]:[transform:none] data-[swipe=cancel]:transition-[transform] data-[swipe=cancel]:duration-fast data-[swipe=cancel]:ease-newt motion-reduce:data-[swipe=cancel]:transition-none data-[swipe=end]:[transform:translate(var(--radix-toast-swipe-end-x,0),var(--radix-toast-swipe-end-y,0))]",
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
const toastIconVariants = cva("flex size-[18px] shrink-0 [&>svg]:size-full", {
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
})

type ToastVariant = NonNullable<VariantProps<typeof toastVariants>["variant"]>

/* The variant of the enclosing toast, which picks the icon's colour and glyph. */
const ToastVariantContext = React.createContext<ToastVariant>("success")

/* Each glyph on a 24px grid: the outline first, then the marks inside. */
const RING = "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18Z"
const glyphs = {
  info: [RING, "M12 11v5", "M12 8h.01"],
  success: [RING, "M8.5 12.5l2.5 2.5l4.5-5"],
  warning: ["M12 4L21 19.5H3Z", "M12 10v4", "M12 16.8h.01"],
  danger: [RING, "M9.5 9.5l5 5", "M14.5 9.5l-5 5"],
} satisfies Record<ToastVariant, readonly string[]>
const CROSS = ["M7 7l10 10", "M17 7L7 17"]

const Glyph = ({ paths }: { paths: readonly string[] }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {paths.map((d) => (
      <path key={d} d={d} />
    ))}
  </svg>
)

/* `translate` leaves `transform` to a swipe. */
const keyframes = `
@keyframes newt-toast-in { from { opacity: 0; translate: var(--newt-toast-slide); } }
@keyframes newt-toast-out { to { opacity: 0; translate: var(--newt-toast-slide); } }`

/*
 * Radix owns the behaviour: the dismiss timer and its pause on hover, focus
 * and window blur, swipe to dismiss, Escape, and the announcement to screen
 * readers. Only the look is newt/ui's. Every toast needs a `ToastProvider`
 * above it and a `ToastViewport` inside that provider.
 */
const ToastProvider = ToastPrimitive.Provider

/*
 * The list every toast of the provider is rendered into, wherever the toast
 * itself is written. It floats at the bottom inline-end corner, so a toast
 * slides in from the inline-end edge, mirrored in a right-to-left page. Pass
 * `className="static items-start"` to lay it out in the page flow instead.
 * A viewport placed elsewhere sets `--newt-toast-slide` to the offset a toast
 * enters from, such as `[--newt-toast-slide:0_-100%]` at the top.
 */
const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <>
    <style>{keyframes}</style>
    <ToastPrimitive.Viewport
      ref={ref}
      className={cn(
        "fixed bottom-[var(--newt-space-4)] end-[var(--newt-space-4)] z-[130] m-0 flex max-w-[calc(100vw-2*var(--newt-space-4))] list-none flex-col items-end gap-[var(--newt-space-2)] p-0 [--newt-toast-slide:calc(var(--newt-dir,1)*100%)_0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring",
        className
      )}
      {...props}
    />
  </>
))
ToastViewport.displayName = "ToastViewport"

export interface ToastProps
  extends
    React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root>,
    VariantProps<typeof toastVariants> {
  /**
   * Auto-dismiss after this many ms. Defaults to the provider's `duration`,
   * which is 5000. Pass 0 to disable.
   */
  duration?: number
}

/*
 * How the variant is announced. Radix reads a `foreground` toast through an
 * assertive live region, which interrupts the screen reader, and a
 * `background` one politely. Only a danger toast is urgent.
 */
const announcement = (variant: ToastVariant) =>
  variant === "danger" ? "foreground" : "background"

const Toast = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Root>,
  ToastProps
>(({ className, variant, duration, type, ...props }, ref) => {
  const resolved = variant ?? "success"
  return (
    <ToastVariantContext.Provider value={resolved}>
      <ToastPrimitive.Root
        ref={ref}
        type={type ?? announcement(resolved)}
        /* Radix reads 0 as "not set" and falls back to the provider's value. */
        duration={duration === 0 ? Infinity : duration}
        data-variant={resolved}
        className={cn(toastVariants({ variant }), className)}
        {...props}
      />
    </ToastVariantContext.Provider>
  )
})
Toast.displayName = "Toast"

/* The variant's glyph, hidden from assistive technology; the text names it. */
const ToastIcon = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, children, ...props }, ref) => {
  const variant = React.useContext(ToastVariantContext)
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(toastIconVariants({ variant }), className)}
      {...props}
    >
      {children ?? <Glyph paths={glyphs[variant]} />}
    </div>
  )
})
ToastIcon.displayName = "ToastIcon"

const ToastContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex min-w-0 flex-1 flex-col items-start gap-[var(--newt-space-1)]",
      className
    )}
    {...props}
  />
))
ToastContent.displayName = "ToastContent"

const ToastTitle = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Title
    ref={ref}
    className={cn("[font-weight:var(--newt-font-weight-medium)]", className)}
    {...props}
  />
))
ToastTitle.displayName = "ToastTitle"

const ToastDescription = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Description
    ref={ref}
    className={cn("text-newt-text-secondary", className)}
    {...props}
  />
))
ToastDescription.displayName = "ToastDescription"

/*
 * A button that acts on the toast and then closes it. It has no look of its
 * own; wrap a Button with `asChild`. `altText` tells a screen reader user
 * another way to do the same thing, because the toast can be gone before
 * they reach the button.
 */
const ToastAction = ToastPrimitive.Action

/*
 * The secondary icon Button, pulled 4px into the toast's padding so a
 * one-line toast keeps its height. Its accessible name is "Dismiss". With
 * `asChild`, the close behaviour and the "Dismiss" name go on your own element
 * instead; an `aria-label` on that element or on ToastClose wins.
 */
const ToastClose = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Close>
>(({ className, children, asChild = false, ...props }, ref) =>
  asChild ? (
    <ToastPrimitive.Close
      ref={ref}
      aria-label="Dismiss"
      asChild
      className={className}
      {...props}
    >
      {children}
    </ToastPrimitive.Close>
  ) : (
    <ToastPrimitive.Close ref={ref} aria-label="Dismiss" asChild {...props}>
      <Button
        variant="secondary"
        size="icon"
        className={cn(
          "-my-[var(--newt-space-1)] -me-[var(--newt-space-1)] shrink-0 [&_svg]:size-[var(--newt-space-4)]",
          className
        )}
      >
        {children ?? <Glyph paths={CROSS} />}
      </Button>
    </ToastPrimitive.Close>
  )
)
ToastClose.displayName = "ToastClose"

export {
  ToastProvider,
  ToastViewport,
  Toast,
  ToastIcon,
  ToastContent,
  ToastTitle,
  ToastDescription,
  ToastAction,
  ToastClose,
  toastVariants,
  toastIconVariants,
}
