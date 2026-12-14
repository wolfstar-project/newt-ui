import {
  Field,
  FieldHelp,
  Input,
  Label,
  Select,
  Textarea,
} from "@/registry/bases/newt/ui/form-fields"

/* A disabled control dims to half and takes no input or hover. */
export default function FormFieldsDisabledDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Field>
        <Label>Server ID</Label>
        <Input defaultValue="1234567890" disabled />
        <FieldHelp>Set when the server was created.</FieldHelp>
      </Field>
      <Field>
        <Label>Region</Label>
        <Select defaultValue="auto" disabled>
          <option value="auto">Automatic</option>
        </Select>
      </Field>
      <Field>
        <Label>Rules</Label>
        <Textarea
          rows={2}
          defaultValue="Managed by the community team."
          disabled
        />
      </Field>
    </div>
  )
}
