---
"newtui": minor
---

Restyle the tooltip: the bubble floats on `--newt-bg-floating` with a 1px `--newt-border-subtle` edge, an 8px corner and the high elevation shadow, and an arrow on the edge that faces the trigger points at it. The label is `--newt-text-primary`, so it is readable in the light theme too. The bubble fades and grows from 0.95 when it opens and plays that backwards when it closes, and neither moves under reduced motion.

Breaking changes:

- `Tooltip` and `TooltipProvider` take `delay` instead of `delayDuration`. The default is 0 instead of 150ms, so a tooltip opens as soon as the pointer reaches its trigger. Keyboard focus still opens it at once.
- The bubble surface is `--newt-bg-floating` instead of a fixed near-black colour, so it is white in the light theme and its text is dark.
- The padding is 8px by 12px instead of 6px by 10px, the corner is 8px instead of 4px, and the line height is 16px.
- A label longer than 200px wraps onto more lines, centred, instead of staying on one line.
- `TooltipContent` draws an arrow, and its `sideOffset` defaults to 0 instead of 8: it is now the gap between the trigger and the arrow tip, and the bubble still sits 8px from the trigger.
- The `below` example is replaced by `sides`, which opens a tooltip on each side, and a `long` example shows a wrapped label.
- `TooltipProps`, `TooltipProviderProps` and `TooltipContentProps` are exported in React.
- In HTML, the bubble shows while anything in `.newt-tooltip` has focus as well as on hover. `.newt-tooltip--bottom`, `--start` and `--end` open it on another side, `--start` and `--end` follow the reading direction, and `--newt-tooltip-delay` sets a hover delay.
- The HTML registry lists `button` as a dependency of `tooltip`, so the HTML CLI copies the button files with it.

Modal fixes:

- `modal.js` removes `inert` from an overlay when it opens it, so a closed overlay that is put back on the page works again.
- The modal panel clips content that is too wide for it, instead of showing a sideways scrollbar.
