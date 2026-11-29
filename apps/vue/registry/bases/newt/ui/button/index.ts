import { cva, type VariantProps } from "class-variance-authority"

export { default as Button } from "./Button.vue"

/*
 * Leaving a hover is quick (`duration-instant`, ease-in); arriving is a little
 * slower (`duration-base`, ease-out). The border is transparent: it takes no
 * colour, but a forced-colours mode draws it, so the button keeps an edge.
 */
export const buttonVariants = cva(
  "relative box-border inline-flex max-w-full cursor-pointer select-none items-center justify-center gap-[var(--newt-space-1)] whitespace-nowrap border border-solid border-transparent font-[family-name:var(--newt-font-sans)] font-[number:var(--newt-font-weight-medium)] no-underline transition-[background-color,color,border-color,opacity] duration-instant ease-newt-in hover:duration-base hover:ease-newt-out focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-newt-focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50 motion-reduce:transition-none [&>*]:transition-opacity [&>*]:duration-slow [&>*]:ease-newt-out motion-reduce:[&>*]:transition-none",
  {
    variants: {
      variant: {
        primary:
          "bg-newt-brand text-newt-on-accent hover:bg-newt-brand-hover active:bg-newt-brand-active",
        secondary:
          "bg-newt-bg-hover text-newt-text-primary hover:bg-newt-bg-active",
        danger: "bg-newt-danger text-newt-on-accent hover:bg-newt-danger-hover",
        success: "bg-newt-success text-newt-on-accent hover:brightness-90",
        link: "bg-transparent text-newt-text-link hover:underline",
      },
      /*
       * Each size sets the line height after the text size: `cn` drops a
       * `leading-*` that comes before a text size class. The padding is one
       * pixel short of the space token, which the transparent border makes up.
       */
      size: {
        xs: "min-h-newt-control-xs rounded-[var(--newt-radius-sm)] px-[calc(var(--newt-space-2)-1px)] py-[calc(var(--newt-space-1)-1px)] text-[length:var(--newt-font-size-xs)] leading-[var(--newt-line-height-tight)]",
        sm: "min-h-newt-control-sm rounded-[var(--newt-radius-md)] px-[calc(var(--newt-space-3)-1px)] py-[calc(var(--newt-space-1)-1px)] text-[length:var(--newt-font-size-sm)] leading-[var(--newt-line-height-tight)]",
        md: "min-h-newt-control-md rounded-[var(--newt-radius-md)] px-[calc(var(--newt-space-4)-1px)] py-[calc(var(--newt-space-2)-1px)] text-[length:var(--newt-font-size-sm)] leading-[var(--newt-line-height-tight)]",
        /*
         * 32px, the height of a button in a message's action row. The height
         * is fixed, so an emoji image, a leading icon or the link variant
         * cannot make one button of the row taller or shorter.
         */
        message:
          "h-[32px] rounded-[var(--newt-radius-md)] px-[calc(var(--newt-space-4)-1px)] py-0 text-[length:var(--newt-font-size-sm)] leading-[var(--newt-line-height-tight)]",
        lg: "min-h-newt-control-md rounded-[var(--newt-radius-md)] px-[calc(var(--newt-space-6)-1px)] py-[calc(var(--newt-space-3)-1px)] text-[length:var(--newt-font-size-md)] leading-[var(--newt-line-height-tight)]",
        icon: "h-newt-control-sm w-[var(--newt-control-sm)] rounded-[var(--newt-radius-full)] p-[var(--newt-space-1)] text-[length:var(--newt-font-size-sm)] leading-[var(--newt-line-height-tight)]",
      },
      fullWidth: {
        true: "w-full",
      },
      /*
       * The label stays in place, invisible, so the button keeps its width
       * and its accessible name; the dots sit over it.
       */
      loading: {
        true: "cursor-wait [&>:not([data-button-dots])]:opacity-0",
      },
      /* Set when the button has a text label; an icon-only button has none. */
      labelled: {
        true: "",
      },
    },
    compoundVariants: [
      /*
       * A labelled button is never narrower than this, so a row of short
       * labels ("OK", "No") still reads as a row of buttons.
       */
      {
        variant: ["primary", "secondary", "danger", "success"],
        size: ["xs", "sm"],
        labelled: true,
        class: "min-w-[60px]",
      },
      {
        variant: ["primary", "secondary", "danger", "success"],
        size: ["md", "lg"],
        labelled: true,
        class: "min-w-[100px]",
      },
      {
        variant: "link",
        size: ["xs", "sm", "md", "message", "lg"],
        class: "px-0",
      },
    ],
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
