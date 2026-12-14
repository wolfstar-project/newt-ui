"use client"

import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Radix owns the behaviour: roving focus, arrow keys, Home and End, and the
 * tab/panel ids that link each pair. Only the look is newt/ui's.
 */
const Tabs = TabsPrimitive.Root

/*
 * A list whose triggers do not fit scrolls sideways, with its scrollbar
 * hidden; a trigger that takes focus scrolls into view. A scroll box clips at
 * its padding edge, so the list carries 4px of padding, and the same negative
 * margin so the triggers still line up with the content around them: a focus
 * ring stays whole. The `line` rail is a background, so it stays in place
 * while the triggers scroll over it.
 */
const tabsListVariants = cva(
  "box-border flex -m-[var(--newt-space-1)] overflow-x-auto p-[var(--newt-space-1)] [scroll-padding-inline:var(--newt-space-2)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
  {
    variants: {
      variant: {
        line: "w-[calc(100%+2*var(--newt-space-1))] gap-[var(--newt-space-8)] bg-[linear-gradient(var(--newt-border-subtle),var(--newt-border-subtle))] bg-[length:calc(100%-2*var(--newt-space-1))_2px] bg-[position:center_bottom_var(--newt-space-1)] bg-no-repeat",
        pill: "w-fit max-w-[calc(100%+2*var(--newt-space-1))] gap-[var(--newt-space-2)]",
      },
    },
    defaultVariants: { variant: "line" },
  }
)

/*
 * Leaving a hover is quick (`duration-instant`, ease-in); arriving is a little
 * slower (`duration-base`, ease-out). In `line` each trigger draws its own
 * 2px indicator in the brand text colour and grows it when it opens. The
 * active pill is filled and edged with an inset shadow. The text size comes
 * before the line height: `cn` drops a `leading-*` that comes before a text
 * size class.
 */
const tabsTriggerVariants = cva(
  "relative box-border inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-[var(--newt-space-2)] whitespace-nowrap border-0 bg-transparent font-[family-name:var(--newt-font-sans)] text-[length:var(--newt-font-size-sm)] font-[number:var(--newt-font-weight-medium)] leading-[var(--newt-line-height-tight)] text-newt-text-muted transition-[color,background-color] duration-instant ease-newt-in hover:duration-base hover:ease-newt-out enabled:data-[state=inactive]:hover:text-newt-text-secondary data-[state=active]:text-newt-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none",
  {
    variants: {
      variant: {
        line: "rounded-[var(--newt-radius-sm)] px-0 pb-[var(--newt-space-4)] pt-0 after:absolute after:bottom-0 after:end-0 after:start-0 after:h-[2px] after:scale-x-0 after:rounded-[var(--newt-radius-full)] after:bg-newt-text-brand after:opacity-0 after:transition-[transform,scale,opacity] after:duration-instant after:ease-newt-in data-[state=active]:after:scale-x-100 data-[state=active]:after:opacity-100 data-[state=active]:after:duration-base data-[state=active]:after:ease-newt-out motion-reduce:after:transition-none",
        pill: "min-h-newt-control-sm rounded-[var(--newt-radius-full)] px-[var(--newt-space-3)] py-[var(--newt-space-1)] enabled:data-[state=inactive]:hover:bg-newt-bg-hover data-[state=active]:bg-newt-bg-active data-[state=active]:shadow-[inset_0_0_0_1px_var(--newt-border-strong)]",
      },
    },
    defaultVariants: { variant: "line" },
  }
)

type TabsVariant = NonNullable<VariantProps<typeof tabsListVariants>["variant"]>

/* The list tells its triggers which variant to draw. */
const TabsVariantContext = React.createContext<TabsVariant>("line")

type TabsListProps = React.ComponentPropsWithoutRef<
  typeof TabsPrimitive.List
> & {
  /** `line` draws a bar under the active tab; `pill` fills it. */
  variant?: TabsVariant
}

const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  TabsListProps
>(({ className, variant = "line", ...props }, ref) => (
  <TabsVariantContext.Provider value={variant}>
    <TabsPrimitive.List
      ref={ref}
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  </TabsVariantContext.Provider>
))
TabsList.displayName = "TabsList"

const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, onFocus, onBlur, onMouseDown, onMouseUp, ...props }, ref) => {
  const variant = React.useContext(TabsVariantContext)
  /*
   * Radix focuses a trigger from script in its own `onMouseDown`, and Chrome
   * then counts that focus as `:focus-visible`. The press marks itself here,
   * just before Radix runs (a touch tap reaches it as the mousedown that
   * follows the tap), so its focus does not scroll the page. The mark only
   * stands for the primary button without Ctrl, which is when Radix focuses,
   * and the mouseup or a blur clears it when no focus follows.
   */
  const pressed = React.useRef(false)
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(tabsTriggerVariants({ variant }), className)}
      onMouseDown={(event) => {
        onMouseDown?.(event)
        pressed.current =
          !event.defaultPrevented && event.button === 0 && !event.ctrlKey
      }}
      onMouseUp={(event) => {
        pressed.current = false
        onMouseUp?.(event)
      }}
      onBlur={(event) => {
        pressed.current = false
        onBlur?.(event)
      }}
      onFocus={(event) => {
        const fromPress = pressed.current
        pressed.current = false
        onFocus?.(event)
        /*
         * The browser leaves a half-hidden trigger where it is when it takes
         * focus; scroll the list just far enough to show all of it. Only for
         * keyboard focus, so a press with the mouse does not move the page,
         * and not when your own `onFocus` prevented the default.
         */
        if (
          !event.defaultPrevented &&
          !fromPress &&
          event.currentTarget.matches(":focus-visible")
        )
          event.currentTarget.scrollIntoView({
            block: "nearest",
            inline: "nearest",
          })
      }}
      {...props}
    />
  )
})
TabsTrigger.displayName = "TabsTrigger"

const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "mt-[var(--newt-space-4)] rounded-[var(--newt-radius-sm)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring",
      className
    )}
    {...props}
  />
))
TabsContent.displayName = "TabsContent"

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  tabsListVariants,
  tabsTriggerVariants,
  type TabsListProps,
  type TabsVariant,
}
