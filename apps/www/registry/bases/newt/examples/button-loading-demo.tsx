"use client"

import * as React from "react"

import { Button } from "@/registry/bases/newt/ui/button"

/*
 * The first button loads for two seconds after a click. While it loads it
 * keeps its width and its focus, and a second click does nothing.
 */
export default function ButtonLoadingDemo() {
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!saving) return
    const timer = window.setTimeout(() => setSaving(false), 2000)
    return () => window.clearTimeout(timer)
  }, [saving])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading={saving} onClick={() => setSaving(true)}>
        Save changes
      </Button>
      <Button variant="secondary" loading>
        Loading
      </Button>
      <Button variant="danger" size="sm" loading>
        Delete
      </Button>
    </div>
  )
}
