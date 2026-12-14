"use client"

import * as React from "react"

import {
  CheckboxGroup,
  CheckboxOption,
} from "@/registry/bases/newt/ui/checkbox-group"

const NOTIFICATIONS = [
  {
    value: "mentions",
    label: "Mentions",
    description: "When somebody names you or a role you hold.",
  },
  { value: "replies", label: "Replies" },
  { value: "events", label: "Event reminders" },
]

/*
 * The first row stands for the others. It is ticked when all of them are,
 * clear when none are, and indeterminate in between: it draws a dash and a
 * screen reader hears "mixed". A press on it ticks or clears them all.
 */
export default function CheckboxGroupIndeterminateDemo() {
  const [chosen, setChosen] = React.useState<readonly string[]>(["mentions"])
  const all =
    chosen.length === NOTIFICATIONS.length
      ? true
      : chosen.length === 0
        ? false
        : "indeterminate"

  return (
    <CheckboxGroup
      className="w-full max-w-[360px]"
      label="Notify me about"
      name="notify"
      value={chosen}
      onValueChange={setChosen}
    >
      <CheckboxOption
        checked={all}
        onCheckedChange={(next) =>
          setChosen(next ? NOTIFICATIONS.map((each) => each.value) : [])
        }
      >
        All notifications
      </CheckboxOption>
      {NOTIFICATIONS.map((each) => (
        <CheckboxOption
          key={each.value}
          className="ps-[var(--newt-space-8)]"
          value={each.value}
          description={each.description}
        >
          {each.label}
        </CheckboxOption>
      ))}
    </CheckboxGroup>
  )
}
