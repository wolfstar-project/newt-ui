"use client"

import { useEffect } from "react"

/** Registers the elements in the browser: they need the DOM. */
export function NewtElements() {
  useEffect(() => {
    void import("@newtui/elements")
  }, [])
  return null
}
