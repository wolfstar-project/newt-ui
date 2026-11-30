import { Button } from "@/registry/bases/newt/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/bases/newt/ui/tooltip"

const SIDES = [
  { side: "top", label: "Top", text: "Above the trigger" },
  { side: "right", label: "Right", text: "To the right" },
  { side: "bottom", label: "Bottom", text: "Below the trigger" },
  { side: "left", label: "Left", text: "To the left" },
] as const

/*
 * The label opens above its trigger by default. `side` picks another edge.
 * Radix flips it by itself when there is no room on the chosen side, and the
 * arrow follows to the side it lands on.
 */
export default function TooltipSidesDemo() {
  return (
    <div className="flex flex-wrap gap-[var(--newt-space-2)]">
      {SIDES.map(({ side, label, text }) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="secondary">{label}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>{text}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
