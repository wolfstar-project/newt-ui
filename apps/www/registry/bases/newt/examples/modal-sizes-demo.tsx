import { Button } from "@/registry/bases/newt/ui/button"
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalTitle,
  ModalTrigger,
  type ModalSize,
} from "@/registry/bases/newt/ui/modal"

const SIZES: readonly { size: ModalSize; width: string }[] = [
  { size: "sm", width: "400px" },
  { size: "md", width: "480px" },
  { size: "lg", width: "680px" },
]

/*
 * `size` sets the panel's maximum width. On a narrower screen every size fills
 * the viewport, less a 24px margin.
 */
export default function ModalSizesDemo() {
  return (
    <div className="flex flex-wrap gap-[var(--newt-space-2)]">
      {SIZES.map(({ size, width }) => (
        <Modal key={size}>
          <ModalTrigger asChild>
            <Button variant="secondary">Size {size}</Button>
          </ModalTrigger>
          <ModalContent size={size} aria-describedby={undefined}>
            <ModalHeader>
              <ModalTitle>Size {size}</ModalTitle>
            </ModalHeader>
            <ModalBody>This panel is at most {width} wide.</ModalBody>
            <ModalFooter>
              <ModalClose asChild>
                <Button variant="secondary">Close</Button>
              </ModalClose>
            </ModalFooter>
          </ModalContent>
        </Modal>
      ))}
    </div>
  )
}
