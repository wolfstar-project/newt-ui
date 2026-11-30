import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Leaving a hover is quick (`duration-instant`, ease-in); arriving is a little
 * slower (`duration-base`, ease-out). The border is transparent: it takes no
 * colour, but a forced-colours mode draws it, so the button keeps an edge.
 */
const buttonVariants = cva(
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

const dotsKeyframes = `
@keyframes newt-button-dots-in { from { opacity: 0; } }
@keyframes newt-button-dot {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(0.8); opacity: 0.3; }
}`

/* Three pulsing dots over the hidden label while the button loads. */
const LoadingDots = () => (
  <span
    data-button-dots=""
    aria-hidden="true"
    className="absolute inset-0 flex items-center justify-center gap-[2px] animate-[newt-button-dots-in_var(--newt-duration-slow)_var(--newt-ease-out)] motion-reduce:animate-none"
  >
    <style>{dotsKeyframes}</style>
    {[0, 0.2, 0.4].map((delay) => (
      <span
        key={delay}
        className="h-[6px] w-[6px] rounded-[var(--newt-radius-full)] bg-current animate-[newt-button-dot_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
        style={{ animationDelay: `${delay}s` }}
      />
    ))}
  </span>
)

/* The "opens elsewhere" glyph Discord puts on link buttons. */
const LaunchIcon = () => (
  <svg
    viewBox="0 0 24 24"
    aria-hidden="true"
    focusable="false"
    className="h-4 w-4 shrink-0"
  >
    <path
      fill="currentColor"
      d="M10 5a1 1 0 0 0 0 2h6.59L4.3 19.3a1 1 0 1 0 1.4 1.4L18 8.42V15a1 1 0 1 0 2 0V6a1 1 0 0 0-1-1h-9Z"
    />
  </svg>
)

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /**
   * The element or component to render. Defaults to `button`, or to `a` when
   * `href` is set; pass a router link component to keep client navigation.
   */
  as?: React.ElementType
  /** Render a link to this URL. */
  href?: string
  /** Link target, with `href`. */
  target?: React.AnchorHTMLAttributes<HTMLAnchorElement>["target"]
  /** Link relationship, with `href`. */
  rel?: string
  /** Emoji image URL, rendered before the label. */
  emoji?: string
  /** Accessible name for `emoji`; empty (the default) hides it from readers. */
  emojiAlt?: string
  /**
   * Content before the label, such as an icon component or a unicode emoji.
   * It sits in its own box, so the button's gap separates it from the label.
   */
  leading?: React.ReactNode
  /** Content after the label, before the link-out glyph. */
  trailing?: React.ReactNode
  /** Link-out glyph after the label. Defaults on for `variant="link"`. */
  launchIcon?: boolean
  /**
   * Show three dots over the label and ignore clicks. The button keeps its
   * width, its accessible name and its focus, and sets `aria-busy`.
   */
  loading?: boolean
  /** Fill the width of the container. */
  fullWidth?: boolean
}

/*
 * No box without content: an empty box would still take a gap and push an
 * emoji-only button off centre. `toArray` drops `null`, `undefined` and
 * booleans, so `leading={cond && <Icon />}` leaves no box when `cond` is false.
 */
function renders(node: React.ReactNode): boolean {
  return React.Children.toArray(node).length > 0
}

function stopClick(event: React.MouseEvent<HTMLElement>) {
  event.preventDefault()
}

const Button = React.forwardRef<HTMLElement, ButtonProps>(
  (
    {
      as,
      className,
      variant,
      size,
      type = "button",
      href,
      disabled,
      emoji,
      emojiAlt = "",
      leading,
      trailing,
      launchIcon,
      loading = false,
      fullWidth = false,
      onClick,
      children,
      ...props
    },
    ref
  ) => {
    const Tag: React.ElementType = as ?? (href === undefined ? "button" : "a")
    const isButton = Tag === "button"
    const showLaunch = launchIcon ?? variant === "link"
    /*
     * A loading button stays focusable, so it must stop the click itself,
     * including the one `Enter` and `Space` fire. So must a disabled router
     * component, or a disabled link the caller gave a handler: neither has a
     * native `disabled`. Every other button gets the caller's handler as is,
     * so a Server Component can render it.
     */
    const stopsClick =
      loading ||
      (disabled === true &&
        !isButton &&
        (as !== undefined || onClick !== undefined))
    return (
      <Tag
        ref={ref}
        type={isButton ? type : undefined}
        /*
         * A link has no `disabled`: it loses its `href` instead, which takes
         * it out of the tab order, and says so with `aria-disabled`.
         */
        href={disabled ? undefined : href}
        disabled={isButton ? disabled : undefined}
        aria-disabled={!isButton && disabled ? true : undefined}
        aria-busy={loading || undefined}
        className={cn(
          buttonVariants({
            variant,
            size,
            fullWidth,
            loading,
            labelled: renders(children),
          }),
          className
        )}
        {...props}
        onClick={stopsClick ? stopClick : onClick}
      >
        {emoji ? (
          <img
            src={emoji}
            alt={emojiAlt}
            aria-hidden={emojiAlt === "" ? true : undefined}
            draggable={false}
            className="h-[1.375em] w-[1.375em] shrink-0 object-contain align-bottom"
          />
        ) : null}
        {renders(leading) ? (
          <span className="inline-flex shrink-0 items-center">{leading}</span>
        ) : null}
        {renders(children) ? (
          <span className="truncate">{children}</span>
        ) : null}
        {renders(trailing) ? (
          <span className="inline-flex shrink-0 items-center">{trailing}</span>
        ) : null}
        {showLaunch ? <LaunchIcon /> : null}
        {loading ? <LoadingDots /> : null}
      </Tag>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
