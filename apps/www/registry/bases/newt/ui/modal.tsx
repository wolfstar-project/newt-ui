"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Dialog as DialogPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Radix owns the behaviour: open state, the focus trap, Escape and outside
 * press, scroll lock, hiding the page from screen readers, and giving focus
 * back to the trigger. Only the look is newt/ui's.
 */
const Modal = DialogPrimitive.Root

/*
 * It has no look of its own. Pass `asChild` to put the state on your own
 * button: `<ModalTrigger asChild><Button>Open</Button></ModalTrigger>`.
 * Focus returns to the trigger when the modal closes. A modal opened from
 * state alone has no trigger, so pass `onCloseAutoFocus` to `ModalContent`
 * to say where focus goes.
 */
const ModalTrigger = DialogPrimitive.Trigger

/**
 * Closes the modal when activated. Wrap a Button with `asChild` to keep its styling:
 * `<ModalClose asChild><Button variant="secondary">Cancel</Button></ModalClose>`
 */
const ModalClose = DialogPrimitive.Close

/*
 * The panel is centred with `inset-0` and `m-auto`, not with a transform, so
 * the open and close animations can scale it freely. It keeps a 24px margin to
 * the viewport and never grows past its height: `ModalBody` scrolls instead.
 * A `<form>` child is `display: contents`, so a form around the body and the
 * footer changes nothing. Another wrapper keeps the body from shrinking; then
 * the whole panel scrolls, and nothing is cut off.
 * Opening fades and scales up from 0.95 in `--newt-duration-slow`; closing
 * plays it backwards in `--newt-duration-fast`, and the primitive keeps the
 * panel mounted until the animation ends. Reduced motion turns both off.
 */
const modalContentVariants = cva(
  "fixed inset-0 z-[100] m-auto box-border flex h-fit w-[calc(100%-2*var(--newt-space-6))] flex-col overflow-y-auto overflow-x-hidden rounded-[var(--newt-radius-lg)] pb-[var(--newt-space-4)] border border-solid border-newt-border-subtle bg-newt-bg-floating text-newt-text-secondary shadow-elevation-high outline-none [&>form]:contents data-[state=open]:animate-[newt-modal-in_var(--newt-duration-slow)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-modal-out_var(--newt-duration-fast)_var(--newt-ease-overlay)_forwards] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none",
  {
    variants: {
      /* Each width is a maximum; a narrower viewport gets a narrower panel. */
      size: {
        sm: "max-h-[min(720px,calc(100%-2*var(--newt-space-6)))] max-w-[400px]",
        md: "max-h-[min(800px,calc(100%-2*var(--newt-space-6)))] max-w-[480px]",
        lg: "max-h-[calc(100%-2*var(--newt-space-6))] max-w-[680px]",
      },
    },
    defaultVariants: { size: "md" },
  }
)

type ModalSize = NonNullable<VariantProps<typeof modalContentVariants>["size"]>

const overlayClassName =
  "fixed inset-0 z-[100] bg-newt-overlay data-[state=open]:animate-[newt-modal-overlay-in_var(--newt-duration-slow)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-modal-overlay-out_var(--newt-duration-fast)_var(--newt-ease-overlay)_forwards] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none"

/* `scale` leaves `transform` free for a caller that positions the panel. */
const keyframes = `
@keyframes newt-modal-in { from { opacity: 0; scale: 0.95; } }
@keyframes newt-modal-out { to { opacity: 0; scale: 0.95; } }
@keyframes newt-modal-overlay-in { from { opacity: 0; } }
@keyframes newt-modal-overlay-out { to { opacity: 0; } }`

type ModalContentProps = React.ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> & {
  /**
   * The panel's maximum width: `sm` 400px, `md` 480px, `lg` 680px.
   * @default "md"
   */
  size?: ModalSize
  /**
   * The element the overlay and panel are portalled into. Defaults to
   * `document.body`. A modal opened below a `DirectionProvider` or a themed
   * wrapper passes that element, so it keeps the direction and the palette.
   */
  container?: React.ComponentProps<typeof DialogPrimitive.Portal>["container"]
}

const ModalContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  ModalContentProps
>(({ className, children, container, size = "md", ...props }, ref) => (
  <DialogPrimitive.Portal container={container}>
    <style>{keyframes}</style>
    <DialogPrimitive.Overlay className={overlayClassName} />
    <DialogPrimitive.Content
      ref={ref}
      data-size={size}
      className={cn(modalContentVariants({ size }), className)}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
))
ModalContent.displayName = "ModalContent"

const ModalHeader = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex shrink-0 flex-col gap-[var(--newt-space-2)] break-words px-[var(--newt-space-6)] pb-[var(--newt-space-2)] pt-[var(--newt-space-6)]",
      className
    )}
    {...props}
  />
))
ModalHeader.displayName = "ModalHeader"

/** The dialog's accessible name. Give it real text. */
const ModalTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn(
      "m-0 text-[length:var(--newt-font-size-lg)] font-[number:var(--newt-font-weight-semibold)] leading-[var(--newt-line-height-tight)] text-newt-text-primary",
      className
    )}
    {...props}
  />
))
ModalTitle.displayName = "ModalTitle"

/**
 * Radix links it to the dialog with `aria-describedby`. A modal without one
 * passes `aria-describedby={undefined}` to `ModalContent` to say so.
 */
const ModalDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn(
      "m-0 text-[length:var(--newt-font-size-md)] font-[number:var(--newt-font-weight-normal)] leading-[var(--newt-line-height-tight)] text-newt-text-secondary",
      className
    )}
    {...props}
  />
))
ModalDescription.displayName = "ModalDescription"

/*
 * The part that scrolls when the panel reaches the viewport height. The header
 * and the footer keep their size. A form that wraps the body and the footer
 * needs nothing: a form child of the panel is `display: contents`.
 */
const ModalBody = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "min-h-0 flex-[0_1_auto] overflow-y-auto overscroll-contain break-words px-[var(--newt-space-6)] pb-[var(--newt-space-2)] pt-[var(--newt-space-4)] text-[length:var(--newt-font-size-md)] leading-[var(--newt-line-height-tight)] text-newt-text-secondary",
        className
      )}
      {...props}
    />
  )
)
ModalBody.displayName = "ModalBody"

const ModalFooter = React.forwardRef<
  HTMLDivElement,
  React.ComponentProps<"div">
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex shrink-0 flex-wrap justify-end gap-[var(--newt-space-2)] px-[var(--newt-space-6)] pb-0 pt-[var(--newt-space-4)]",
      className
    )}
    {...props}
  />
))
ModalFooter.displayName = "ModalFooter"

export {
  Modal,
  ModalTrigger,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalBody,
  ModalFooter,
  ModalClose,
  modalContentVariants,
}
export type { ModalContentProps, ModalSize }
