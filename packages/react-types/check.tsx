import "./index"

// The generated augmentation is only worth publishing if a tag type-checks
// and a wrong value does not. `tsc --noEmit` runs this file.

export const ok = (
  <newt-button variant="danger" size="sm" loading className="cta">
    Delete
  </newt-button>
)

export const progress = <newt-progress value={50} tone="success" label="Sync" />

// @ts-expect-error `variant` is one of a fixed list
export const wrongVariant = <newt-button variant="nope" />

// @ts-expect-error `loading` is a boolean
export const wrongFlag = <newt-button loading="yes" />
