import { cva, type VariantProps } from "class-variance-authority"
import type { InjectionKey, Ref } from "vue"

export { default as Tabs } from "./Tabs.vue"
export { default as TabsList } from "./TabsList.vue"
export { default as TabsTrigger } from "./TabsTrigger.vue"
export { default as TabsContent } from "./TabsContent.vue"

/*
 * A list whose triggers do not fit scrolls sideways, with its scrollbar
 * hidden; a trigger that takes focus scrolls into view. A scroll box clips at
 * its padding edge, so the list carries 4px of padding, and the same negative
 * margin so the triggers still line up with the content around them: a focus
 * ring stays whole. The `line` rail is a background, so it stays in place
 * while the triggers scroll over it.
 */
export const tabsListVariants = cva(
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
export const tabsTriggerVariants = cva(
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

/** `line` draws a bar under the active tab; `pill` fills it. */
export type TabsVariant = NonNullable<
  VariantProps<typeof tabsListVariants>["variant"]
>

/** The list tells its triggers which variant to draw. */
export const tabsVariantKey: InjectionKey<Readonly<Ref<TabsVariant>>> =
  Symbol("newt-tabs-variant")
