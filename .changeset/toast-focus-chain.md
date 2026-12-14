---
"newtui": patch
---

The HTML `toast` hands focus back to where it came from after Escape closes several toasts in a row. Each toast used to record the previous toast's close button as its origin, so focus fell to the page.
