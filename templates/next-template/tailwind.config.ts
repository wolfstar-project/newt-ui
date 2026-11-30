import type { Config } from "tailwindcss"

/**
 * newt/ui Tailwind preset.
 * Every color/radius/font/shadow maps to a `--newt-*` CSS variable defined in
 * the app's global stylesheet (source of truth:
 * packages/cli/registry/html/tokens.css).
 */
const newtPreset: Omit<Config, "content"> = {
  darkMode: ["class"],
  theme: {
    extend: {
      colors: {
        newt: {
          "bg-base": "var(--newt-bg-base)",
          "bg-surface": "var(--newt-bg-surface)",
          "bg-elevated": "var(--newt-bg-elevated)",
          "bg-floating": "var(--newt-bg-floating)",
          "bg-input": "var(--newt-bg-input)",
          "bg-hover": "var(--newt-bg-hover)",
          "bg-active": "var(--newt-bg-active)",
          border: "var(--newt-border)",
          "border-subtle": "var(--newt-border-subtle)",
          "border-strong": "var(--newt-border-strong)",
          "focus-ring": "var(--newt-focus-ring)",
          "text-primary": "var(--newt-text-primary)",
          "text-secondary": "var(--newt-text-secondary)",
          "text-muted": "var(--newt-text-muted)",
          "text-link": "var(--newt-text-link)",
          "text-danger": "var(--newt-text-danger)",
          "text-brand": "var(--newt-text-brand)",
          brand: "var(--newt-brand)",
          "brand-hover": "var(--newt-brand-hover)",
          "brand-active": "var(--newt-brand-active)",
          online: "var(--newt-online)",
          success: "var(--newt-success)",
          idle: "var(--newt-idle)",
          dnd: "var(--newt-dnd)",
          offline: "var(--newt-offline)",
          danger: "var(--newt-danger)",
          "danger-hover": "var(--newt-danger-hover)",
        },
      },
      fontFamily: {
        sans: "var(--newt-font-sans)",
        mono: "var(--newt-font-mono)",
        display: "var(--newt-font-display)",
      },
      borderRadius: {
        sm: "var(--newt-radius-sm)",
        md: "var(--newt-radius-md)",
        lg: "var(--newt-radius-lg)",
        full: "var(--newt-radius-full)",
      },
      boxShadow: {
        "elevation-low": "var(--newt-shadow-elevation-low)",
        "elevation-high": "var(--newt-shadow-elevation-high)",
      },
      height: {
        "newt-control-xs": "var(--newt-control-xs)",
        "newt-control-sm": "var(--newt-control-sm)",
        "newt-control-md": "var(--newt-control-md)",
      },
      minHeight: {
        "newt-control-xs": "var(--newt-control-xs)",
        "newt-control-sm": "var(--newt-control-sm)",
        "newt-control-md": "var(--newt-control-md)",
      },
      transitionTimingFunction: {
        newt: "var(--newt-ease)",
        "newt-in": "var(--newt-ease-in)",
        "newt-out": "var(--newt-ease-out)",
        "newt-overlay": "var(--newt-ease-overlay)",
      },
      transitionDuration: {
        instant: "var(--newt-duration-instant)",
        fast: "var(--newt-duration-fast)",
        base: "var(--newt-duration-base)",
        slow: "var(--newt-duration-slow)",
      },
    },
  },
}

const config: Config = {
  presets: [newtPreset],
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  plugins: [require("tailwindcss-animate")],
}
export default config
