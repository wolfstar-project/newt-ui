import { Button } from "@/registry/bases/newt/ui/button"
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDescription,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
} from "@/registry/bases/newt/ui/modal"

/*
 * A dialog that only informs needs no footer: one `ModalClose` in the corner
 * is its way out, a secondary icon `Button`. It sits outside the header so
 * "Close" stays out of the dialog's accessible name. The body text is the
 * description, so a screen reader reads it after the title.
 */
export default function ModalCloseButtonDemo() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant="secondary">What&apos;s new</Button>
      </ModalTrigger>
      <ModalContent>
        <ModalHeader className="pe-[calc(2*var(--newt-space-2)+var(--newt-control-sm))]">
          <ModalTitle>What&apos;s new</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <ModalDescription>
            Threads now keep their place when you switch channels, and the
            member list remembers which roles you collapsed.
          </ModalDescription>
        </ModalBody>
        <ModalClose asChild>
          <Button
            variant="secondary"
            size="icon"
            aria-label="Close"
            className="absolute end-[var(--newt-space-2)] top-[var(--newt-space-3)]"
          >
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="size-[var(--newt-space-4)]"
            >
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                d="m4 4 8 8m0-8-8 8"
              />
            </svg>
          </Button>
        </ModalClose>
      </ModalContent>
    </Modal>
  )
}
