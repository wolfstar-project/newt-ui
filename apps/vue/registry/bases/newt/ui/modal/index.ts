import { cva, type VariantProps } from "class-variance-authority"

export { default as Modal } from "./Modal.vue"
export { default as ModalTrigger } from "./ModalTrigger.vue"
export { default as ModalContent } from "./ModalContent.vue"
export { default as ModalHeader } from "./ModalHeader.vue"
export { default as ModalTitle } from "./ModalTitle.vue"
export { default as ModalDescription } from "./ModalDescription.vue"
export { default as ModalBody } from "./ModalBody.vue"
export { default as ModalFooter } from "./ModalFooter.vue"
export { default as ModalClose } from "./ModalClose.vue"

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
export const modalContentVariants = cva(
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

export type ModalSize = NonNullable<
  VariantProps<typeof modalContentVariants>["size"]
>
