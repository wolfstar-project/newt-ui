import { SelectMenu } from "@/registry/bases/newt/ui/select-menu"

const OPTIONS = [
  { value: "auto", label: "Automatic" },
  { value: "720", label: "720p" },
  { value: "1080", label: "1080p" },
  { value: "source", label: "Source" },
]

/* `md` matches a 40px input or button; `sm` matches a 32px one. */
export default function SelectMenuSizesDemo() {
  return (
    <div className="flex w-full max-w-[400px] flex-col gap-[var(--newt-space-3)]">
      <SelectMenu options={OPTIONS} defaultValue="auto" label="Resolution" />
      <SelectMenu
        size="sm"
        options={OPTIONS}
        defaultValue="1080"
        label="Resolution, small"
      />
    </div>
  )
}
