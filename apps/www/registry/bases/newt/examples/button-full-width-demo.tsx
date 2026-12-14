import { Button } from "@/registry/bases/newt/ui/button"

/* `fullWidth` fills the container, here a narrow form column. */
export default function ButtonFullWidthDemo() {
  return (
    <div className="flex w-full max-w-[320px] flex-col gap-2">
      <Button fullWidth>Continue</Button>
      <Button variant="secondary" fullWidth>
        Back
      </Button>
    </div>
  )
}
