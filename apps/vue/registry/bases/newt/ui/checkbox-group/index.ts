import type { InjectionKey, Ref } from "vue"

export { default as CheckboxGroup } from "./CheckboxGroup.vue"
export { default as CheckboxOption } from "./CheckboxOption.vue"

/** What a row shows: ticked, clear, or a mix of the rows it stands for. */
export type CheckboxOptionChecked = boolean | "indeterminate"

/** What a row needs from the group it sits in. */
export interface CheckboxGroupContext {
  readonly values: Ref<readonly string[]>
  readonly toggle: (value: string) => void
  readonly name: Ref<string | undefined>
  readonly disabled: Ref<boolean>
}

export const checkboxGroupKey: InjectionKey<CheckboxGroupContext> = Symbol(
  "newt-checkbox-group"
)
