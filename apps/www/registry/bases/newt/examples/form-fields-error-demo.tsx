"use client"

import * as React from "react"

import {
  Field,
  FieldHelp,
  Input,
  Label,
} from "@/registry/bases/newt/ui/form-fields"

/*
 * `invalid` is said once, on the field: the input inside reads it for its
 * edge and `aria-invalid`, and lists the error line in `aria-describedby`.
 * The error line is announced when it appears.
 */
export default function FormFieldsErrorDemo() {
  const [name, setName] = React.useState("Game Night!")
  const invalid = !/^[a-z0-9-]+$/.test(name)

  return (
    <Field invalid={invalid} className="w-full max-w-sm">
      <Label>Channel name</Label>
      <Input value={name} onChange={(event) => setName(event.target.value)} />
      {invalid ? (
        <FieldHelp variant="error">
          Use lowercase letters, numbers and hyphens only.
        </FieldHelp>
      ) : (
        <FieldHelp>Members will see #{name}.</FieldHelp>
      )}
    </Field>
  )
}
