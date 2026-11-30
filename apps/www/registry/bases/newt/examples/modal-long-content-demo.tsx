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
} from "@/registry/bases/newt/ui/modal"

const RULES = [
  "Be kind. Disagree with the idea, not with the person.",
  "Keep each channel on its topic; off-topic talk goes in the lounge.",
  "No spam, self-promotion or unsolicited direct messages.",
  "Mark spoilers, and keep anything not safe for work out entirely.",
  "Do not share anyone's personal details, including your own.",
  "Use a thread for a long discussion so the channel stays readable.",
  "Listen to the moderators. Appeal a decision in private, not in public.",
  "Report a problem with the report action instead of answering it.",
]

/*
 * The body scrolls on its own: the title and the actions stay where they are
 * however long the text gets. The panel stops 24px short of the viewport, and
 * `max-h-48` caps the body earlier, so it scrolls on a tall screen too.
 */
export default function ModalLongContentDemo() {
  return (
    <Modal>
      <ModalTrigger asChild>
        <Button variant="secondary">Read the rules</Button>
      </ModalTrigger>
      <ModalContent aria-describedby={undefined}>
        <ModalHeader>
          <ModalTitle>Server rules</ModalTitle>
        </ModalHeader>
        <ModalBody className="max-h-48">
          <ol className="flex list-decimal flex-col gap-3 ps-5">
            {RULES.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ol>
        </ModalBody>
        <ModalFooter>
          <ModalClose asChild>
            <Button variant="secondary">Not now</Button>
          </ModalClose>
          <ModalClose asChild>
            <Button>I agree</Button>
          </ModalClose>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}
