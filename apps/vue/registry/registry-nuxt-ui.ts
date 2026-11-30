/*
 * Nuxt UI reads its colours, text and surface levels, borders and radius from
 * `--ui-*` custom properties. Pointing each one at the `--newt-*` token that
 * plays the same part is what makes its components follow the newt/ui theme,
 * including the light palette and any token a project has overridden.
 *
 * One value stays literal: `--ui-bg-inverted`, the fill Nuxt UI gives its
 * `neutral` colour (a solid badge, kbd or alert, a checked checkbox). Its
 * text is `--ui-text-inverted`, the white of a filled control in both
 * palettes, so the fill must be dark in both palettes, and no token is. The
 * tooltip does not use it: `nuxt-ui.ts` puts the tooltip on the floating
 * surface, as newt/ui's own tooltip.
 *
 * `--ui-error` is the fill and the edge of an error control. Where Nuxt UI
 * writes it as text, `nuxt-ui.ts` uses `--newt-text-danger` instead, which
 * keeps 4.5:1 on every surface.
 */
export const nuxtUiVars = {
  "--ui-primary": "var(--newt-brand)",
  "--ui-secondary": "var(--newt-text-link)",
  "--ui-success": "var(--newt-online)",
  "--ui-info": "var(--newt-text-link)",
  "--ui-warning": "var(--newt-idle)",
  "--ui-error": "var(--newt-danger)",
  "--ui-text-dimmed": "var(--newt-text-muted)",
  "--ui-text-muted": "var(--newt-text-muted)",
  "--ui-text-toned": "var(--newt-text-secondary)",
  "--ui-text": "var(--newt-text-secondary)",
  "--ui-text-highlighted": "var(--newt-text-primary)",
  "--ui-text-inverted": "var(--newt-on-accent)",
  "--ui-bg": "var(--newt-bg-base)",
  "--ui-bg-muted": "var(--newt-bg-surface)",
  "--ui-bg-elevated": "var(--newt-bg-elevated)",
  "--ui-bg-accented": "var(--newt-bg-active)",
  "--ui-bg-inverted": "#111214",
  "--ui-border": "var(--newt-border)",
  "--ui-border-muted": "var(--newt-border)",
  "--ui-border-accented": "var(--newt-border)",
  "--ui-border-inverted": "var(--newt-text-primary)",
  /*
   * Nuxt UI's controls are `rounded-md`, which is one and a half times this
   * value; dividing makes that land on the newt/ui control radius.
   */
  "--ui-radius": "calc(var(--newt-radius-sm) / 1.5)",
  "--font-sans": "var(--newt-font-sans)",
  "--font-mono": "var(--newt-font-mono)",
}

/*
 * Nuxt UI declares its light values on `:root` and `.light` and its dark ones
 * on `.dark`; naming all three replaces both sets with one that follows the
 * tokens instead.
 */
export const NUXT_UI_SELECTOR = ":root, .light, .dark"
