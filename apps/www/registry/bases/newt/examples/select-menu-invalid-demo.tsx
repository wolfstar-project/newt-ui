"use client"

import * as React from "react"

import { Field, FieldHelp, Label } from "@/registry/bases/newt/ui/form-fields"
import { SelectMenu } from "@/registry/bases/newt/ui/select-menu"

const OPTIONS = [
  { value: "eu", label: "Europe" },
  { value: "us-east", label: "US East" },
  { value: "us-west", label: "US West" },
  { value: "asia", label: "Asia Pacific" },
]

/*
 * Inside a field, the menu reads `invalid` from it: the trigger takes the
 * danger edge and `aria-invalid`, and lists the error line in
 * `aria-describedby`. Picking a region clears the error.
 */
export default function SelectMenuInvalidDemo() {
  const [region, setRegion] = React.useState<string>()

  return (
    <Field invalid={region === undefined} className="w-full max-w-[400px]">
      <Label>Voice region</Label>
      <SelectMenu
        options={OPTIONS}
        value={region}
        onValueChange={setRegion}
        label="Voice region"
        placeholder="Choose a voice region"
      />
      {region === undefined ? (
        <FieldHelp variant="error">Pick a voice region to save.</FieldHelp>
      ) : (
        <FieldHelp>Members join voice through this region.</FieldHelp>
      )}
    </Field>
  )
}
