import {
  Field,
  FieldHelp,
  Input,
  Label,
} from "@/registry/bases/newt/ui/form-fields"

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
    >
      <circle cx="9" cy="9" r="5.5" />
      <path d="m13 13 4 4" />
    </svg>
  )
}

/*
 * `leading` and `trailing` sit in square slots inside the box. They are
 * decoration: the input keeps its own label, so the slots carry no name.
 */
export default function FormFieldsAccessoriesDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <Label>Search members</Label>
        <Input type="search" placeholder="Username" leading={<SearchIcon />} />
      </Field>
      <Field>
        <Label>Slowmode</Label>
        <Input
          type="number"
          defaultValue={30}
          min={0}
          trailing={<span aria-hidden="true">s</span>}
        />
        <FieldHelp>Seconds between two messages from one member.</FieldHelp>
      </Field>
    </div>
  )
}
