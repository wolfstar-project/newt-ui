"use client"

import { Tooltip as TooltipPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Radix owns the behaviour: the hover delay, opening at once on keyboard
 * focus, Escape to dismiss, and collision-aware placement. Only the look is
 * newt/ui's.
 */

/* True below a `TooltipProvider`, so a tooltip knows it can share that one. */
const SharedProviderContext = React.createContext(false)

type TooltipProviderProps = Omit<
  React.ComponentProps<typeof TooltipPrimitive.Provider>,
  "delayDuration"
> & {
  /**
   * Milliseconds the pointer rests on a trigger before its tooltip opens.
   * Keyboard focus opens it at once.
   * @default 0
   */
  delay?: number
}

/*
 * Optional. Wrap a group of tooltips in one provider and they share its
 * delays: after one closes, its neighbour opens with no wait. The provider
 * holds the one default for `delay`; a lone `Tooltip` brings its own.
 */
function TooltipProvider({ delay = 0, ...props }: TooltipProviderProps) {
  return (
    <SharedProviderContext.Provider value={true}>
      <TooltipPrimitive.Provider delayDuration={delay} {...props} />
    </SharedProviderContext.Provider>
  )
}

type TooltipProps = Omit<
  React.ComponentProps<typeof TooltipPrimitive.Root>,
  "delayDuration"
> & {
  /**
   * Milliseconds the pointer rests on the trigger before it opens. Overrides
   * the provider's `delay` for this tooltip.
   */
  delay?: number
}

/* A tooltip with no `TooltipProvider` above it brings its own. */
function Tooltip({ delay, ...props }: TooltipProps) {
  const shared = React.useContext(SharedProviderContext)
  if (shared) {
    return <TooltipPrimitive.Root delayDuration={delay} {...props} />
  }
  return (
    <TooltipProvider delay={delay}>
      <TooltipPrimitive.Root {...props} />
    </TooltipProvider>
  )
}

const TooltipTrigger = TooltipPrimitive.Trigger

/*
 * The edge is an inset shadow, not a border: a border would shift the arrow
 * off the trigger's centre, because Radix places it inside the border.
 * Radix keeps the bubble mounted until its close animation ends. It grows out
 * of the side that faces the trigger; `scale` leaves `transform` to the
 * positioning wrapper. Reduced motion turns both animations off.
 */
const contentClassName =
  "z-[120] box-border w-max max-w-[200px] break-words rounded-[var(--newt-radius-md)] bg-newt-bg-floating px-[var(--newt-space-3)] py-[var(--newt-space-2)] text-center text-[length:var(--newt-font-size-xs)] font-[number:var(--newt-font-weight-medium)] leading-[16px] text-newt-text-primary shadow-[inset_0_0_0_1px_var(--newt-border-subtle),var(--newt-shadow-elevation-high)] origin-[var(--radix-tooltip-content-transform-origin)] data-[state=delayed-open]:animate-[newt-tooltip-in_var(--newt-duration-fast)_var(--newt-ease-out)] data-[state=instant-open]:animate-[newt-tooltip-in_var(--newt-duration-fast)_var(--newt-ease-out)] data-[state=closed]:animate-[newt-tooltip-out_var(--newt-duration-fast)_var(--newt-ease-out)] motion-reduce:data-[state=delayed-open]:animate-none motion-reduce:data-[state=instant-open]:animate-none motion-reduce:data-[state=closed]:animate-none"

const keyframes = `
@keyframes newt-tooltip-in { from { opacity: 0; scale: 0.95; } }
@keyframes newt-tooltip-out { to { opacity: 0; scale: 0.95; } }`

/*
 * The arrow points down; Radix turns it to face the trigger on whichever side
 * the bubble ends up. It is the edge colour over the surface, then the
 * surface 1px further in. Moved 1px into the bubble, it covers the bubble's
 * edge where they meet, so the two read as one shape.
 *
 * The keyframes ride in the arrow, which is hidden from assistive technology,
 * so the rules never join the description the trigger points at.
 */
function TooltipArrow() {
  return (
    <TooltipPrimitive.Arrow asChild width={16} height={8}>
      <svg
        viewBox="0 0 16 8"
        aria-hidden="true"
        className="block -translate-y-px overflow-visible"
      >
        <style>{keyframes}</style>
        <path
          className="fill-newt-bg-floating"
          d="M0 1H16L9.4 7.6Q8 9 6.6 7.6Z"
        />
        <path
          className="fill-newt-border-subtle"
          d="M0 1H16L9.4 7.6Q8 9 6.6 7.6Z"
        />
        <path
          className="fill-newt-bg-floating"
          d="M0 0H16L9.4 6.6Q8 8 6.6 6.6Z"
        />
      </svg>
    </TooltipPrimitive.Arrow>
  )
}

/*
 * No `asChild`: the content holds the label and the arrow, and Radix merges
 * `asChild` onto a single child only.
 */
type TooltipContentProps = Omit<
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>,
  "asChild"
> & {
  /**
   * The element the tooltip is portalled into. Defaults to `document.body`;
   * pass the enclosing native `<dialog>` or a themed wrapper to keep it there.
   */
  container?: React.ComponentProps<typeof TooltipPrimitive.Portal>["container"]
}

/*
 * `sideOffset` is the gap between the trigger and the arrow tip. At 0 the
 * bubble sits 8px, the arrow's height, from the trigger.
 */
const TooltipContent = React.forwardRef<
  React.ComponentRef<typeof TooltipPrimitive.Content>,
  TooltipContentProps
>(({ className, children, sideOffset = 0, container, ...props }, ref) => (
  <TooltipPrimitive.Portal container={container}>
    <TooltipPrimitive.Content
      ref={ref}
      sideOffset={sideOffset}
      className={cn(contentClassName, className)}
      {...props}
    >
      {children}
      <TooltipArrow />
    </TooltipPrimitive.Content>
  </TooltipPrimitive.Portal>
))
TooltipContent.displayName = "TooltipContent"

export { Tooltip, TooltipProvider, TooltipTrigger, TooltipContent }
export type { TooltipProps, TooltipProviderProps, TooltipContentProps }
