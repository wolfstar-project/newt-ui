<script setup lang="ts">
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectViewport,
} from "reka-ui"
import type { HTMLAttributes, VNode } from "vue"
import { computed, ref, useId } from "vue"
import {
  controlVariants,
  controlWiring,
  useFieldContext,
} from "~~/registry/bases/newt/ui/form-fields"

import { cn } from "@/lib/utils"

import {
  SELECT_MENU_MAX_OPTIONS,
  type SelectMenuAlign,
  type SelectMenuOption,
  type SelectMenuSide,
  type SelectMenuSize,
  type SelectMenuVariant,
} from "."

/*
 * Reka Select owns the behaviour: open state, Escape and outside press, focus
 * moving through the rows and back to the trigger, typeahead, and
 * collision-aware placement. Only the look, the option model and the cap are
 * newt/ui's.
 */
defineOptions({ inheritAttrs: false })

const {
  class: className,
  options: given,
  variant = "settings",
  defaultValue,
  placeholder = "Make a selection",
  disabled = false,
  size,
  /* `undefined` means "let the field decide", as on `Input`. */
  invalid = undefined,
  label,
  container,
  side = "bottom",
  align = "start",
  triggerClass,
  contentClass,
} = defineProps<{
  class?: HTMLAttributes["class"]
  options: readonly SelectMenuOption[]
  variant?: SelectMenuVariant
  /** The value selected on first render, when no `v-model` is bound. */
  defaultValue?: string
  placeholder?: string
  disabled?: boolean
  /** The trigger height: `md` is 40px, `sm` 32px. */
  size?: SelectMenuSize
  /**
   * Marks the menu as failing validation: sets `aria-invalid` and the danger
   * edge on the trigger. Inside a `Field`, the field's `invalid` applies
   * when this is left undefined, and the trigger is described by the
   * field's help and error lines.
   */
  invalid?: boolean
  /**
   * Accessible name of the trigger and the listbox. Outside a `Field` it
   * defaults to "Select an option". Inside a `Field` the trigger takes its
   * name from the field's `Label` unless you pass one.
   */
  label?: string
  /**
   * The element the panel is portalled into. Defaults to `body`; pass the
   * enclosing native `<dialog>` or a themed wrapper to keep it there.
   */
  container?: string | HTMLElement
  /**
   * The side of the trigger the panel opens on. It flips to the opposite
   * side when the preferred one has no room.
   */
  side?: SelectMenuSide
  /** How the panel lines up with the trigger along that side. */
  align?: SelectMenuAlign
  /** Classes merged onto the trigger button, to size or restyle it. */
  triggerClass?: HTMLAttributes["class"]
  /** Classes merged onto the panel. */
  contentClass?: HTMLAttributes["class"]
}>()

defineSlots<{
  /**
   * Replaces what a row draws: the icon or emoji, the label and the
   * description. The row itself and its tick stay the menu's.
   */
  item?: (props: {
    option: SelectMenuOption
    index: number
    selected: boolean
  }) => VNode[]
  /** Replaces the text of the description of an option that has one. */
  "item-description"?: (props: {
    option: SelectMenuOption
    index: number
    selected: boolean
  }) => VNode[]
}>()

/*
 * The cap is applied here rather than left to the caller: a row the platform
 * would reject should not be one the keyboard can reach.
 */
const options = computed(() =>
  variant === "message" ? given.slice(0, SELECT_MENU_MAX_OPTIONS) : given
)

const id = useId()

const emit = defineEmits<{ select: [value: string] }>()

/*
 * The selection is mirrored here because the trigger draws more than the
 * label of the chosen row: its icon and its note come from the option.
 */
const model = defineModel<string | undefined>({ default: undefined })
/*
 * Without a bound v-model, defineModel keeps the pick locally. defaultValue
 * shows only until the first pick, so a parent that clears its model clears
 * the trigger too.
 */
const picked = ref(false)
const selected = computed(
  () => model.value ?? (picked.value ? undefined : defaultValue)
)

const selectedOption = computed(() =>
  options.value.find((option) => option.value === selected.value)
)

function onValueChange(next: string) {
  picked.value = true
  model.value = next
  emit("select", next)
}

/*
 * While the list is open, Reka hides everything outside it from assistive
 * technology, the trigger included. A hidden element that still takes Tab is
 * what an accessibility audit reports, so the trigger leaves the tab order
 * until the list closes. Focus is held in the list meanwhile, and it returns
 * to the trigger by script, which a negative tabindex allows.
 */
const open = ref(false)

/* Inside a `Field`, the trigger is the field's control. */
const field = useFieldContext()
const wiring = computed(() => controlWiring(field, { invalid }))

/* The name a menu gets when nothing else names it. */
const DEFAULT_LABEL = "Select an option"
/*
 * An `aria-label` wins over the field's visible `Label`, so inside a field
 * the default name stays off the trigger.
 */
const triggerLabel = computed(
  () => label ?? (field === undefined ? DEFAULT_LABEL : undefined)
)

/*
 * The trigger is the box of `Input`: the same height, edge, hover, inset
 * focus ring, invalid edge and disabled dimming. An open list keeps the ring,
 * because focus moves into the list while it is open. The chevron sits 12px
 * from the outer edge, as on `Select`.
 */
const triggerClassName =
  "group cursor-pointer justify-between gap-[var(--newt-space-2)] py-0 ps-[var(--newt-space-3)] pe-[calc(var(--newt-space-3)-1px)] text-start data-[state=open]:border-newt-focus-ring data-[state=open]:outline data-[state=open]:outline-2 data-[state=open]:outline-offset-[-2px] data-[state=open]:outline-newt-focus-ring data-[invalid]:data-[state=open]:border-newt-text-danger data-[invalid]:data-[state=open]:outline-newt-text-danger"

/*
 * The panel: 4px off the trigger, 4px of padding around the rows, an 8px
 * radius and a subtle edge on the floating surface. It fades in from 98%
 * scale out of the side that touches the trigger, and plays that backwards
 * on close; Reka keeps it mounted until the closing animation ends.
 */
const contentClassName =
  "z-[110] box-border w-[var(--reka-select-trigger-width)] origin-[var(--reka-select-content-transform-origin)] rounded-[var(--newt-radius-md)] border border-solid border-newt-border-subtle bg-newt-bg-floating p-[var(--newt-space-1)] shadow-elevation-high data-[state=open]:animate-[newt-select-menu-in_var(--newt-duration-fast)_var(--newt-ease-overlay)] data-[state=closed]:animate-[newt-select-menu-out_var(--newt-duration-fast)_var(--newt-ease-overlay)] motion-reduce:data-[state=open]:animate-none motion-reduce:data-[state=closed]:animate-none"

/*
 * A row is at least 40px tall, with 8px before the text and 4px after the
 * tick, so the label lines up with the text of the trigger. The highlight
 * arrives a little slower than it leaves, like a hover.
 */
const itemClassName =
  "group/item box-border flex min-h-newt-control-md cursor-pointer select-none items-center gap-[var(--newt-space-2)] rounded-[var(--newt-radius-sm)] py-[calc(var(--newt-space-1)-1px)] pe-[var(--newt-space-1)] ps-[var(--newt-space-2)] text-[length:var(--newt-font-size-md)] leading-[var(--newt-line-height-tight)] text-newt-text-secondary outline-none transition-colors duration-instant ease-newt-in motion-reduce:transition-none data-[state=checked]:text-newt-text-primary data-[highlighted]:bg-newt-bg-hover data-[highlighted]:text-newt-text-primary data-[highlighted]:duration-base data-[highlighted]:ease-newt-out data-[disabled]:cursor-not-allowed data-[disabled]:text-newt-text-muted data-[disabled]:opacity-50"
</script>

<template>
  <SelectRoot
    :model-value="selected"
    :disabled="disabled"
    @update:model-value="onValueChange"
    @update:open="open = $event"
  >
    <div
      v-bind="$attrs"
      :class="cn('relative w-full max-w-[400px]', className)"
    >
      <SelectTrigger
        :id="wiring.id"
        data-slot="select-menu-trigger"
        :aria-label="triggerLabel"
        :aria-invalid="wiring.ariaInvalid"
        :aria-describedby="wiring.describedBy"
        :data-invalid="wiring.invalid || undefined"
        :tabindex="open ? -1 : undefined"
        :class="cn(controlVariants({ size }), triggerClassName, triggerClass)"
      >
        <span
          class="flex min-w-0 flex-1 items-center gap-[var(--newt-space-2)]"
        >
          <!-- An icon wins over an emoji when an option carries both. -->
          <span
            v-if="selectedOption?.icon || selectedOption?.emoji"
            aria-hidden="true"
            class="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-[length:var(--newt-font-size-md)] leading-none text-newt-text-secondary"
          >
            <component :is="selectedOption.icon" v-if="selectedOption.icon" />
            <template v-else>{{ selectedOption.emoji }}</template>
          </span>
          <span
            :class="cn('truncate', !selectedOption && 'text-newt-text-muted')"
          >
            {{ selectedOption?.label ?? placeholder }}
          </span>
          <span
            v-if="selectedOption?.note"
            class="truncate text-newt-text-muted"
          >
            {{ selectedOption.note }}
          </span>
        </span>
        <!-- Points down when closed, flips when the listbox opens. -->
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
          class="size-[var(--newt-space-5)] shrink-0 text-newt-text-primary transition-transform duration-slow ease-newt-out motion-reduce:transition-none group-data-[state=open]:rotate-180"
        >
          <path
            fill="currentColor"
            d="M5.3 9.3a1 1 0 0 1 1.4 0l5.3 5.29 5.3-5.3a1 1 0 1 1 1.4 1.42l-6 6a1 1 0 0 1-1.4 0l-6-6a1 1 0 0 1 0-1.42Z"
          />
        </svg>
      </SelectTrigger>
    </div>

    <SelectPortal :to="container">
      <SelectContent
        data-slot="select-menu-content"
        position="popper"
        :side="side"
        :align="align"
        :side-offset="4"
        :aria-label="label ?? DEFAULT_LABEL"
        :class="cn(contentClassName, contentClass)"
      >
        <!--
          A message select shows its scrollbar: the list is capped, so the bar
          is what says there is more of it below the fold. Reka hides the
          viewport's scrollbar with an attribute selector, so the two rules
          that bring it back repeat that attribute to outrank it.
        -->
        <SelectViewport
          :class="
            variant === 'message'
              ? cn(
                  'max-h-[300px]',
                  '[&[data-reka-select-viewport]]:[scrollbar-width:thin] [scrollbar-color:var(--newt-bg-active)_transparent]',
                  '[&[data-reka-select-viewport]::-webkit-scrollbar]:block [&::-webkit-scrollbar]:w-2',
                  '[&::-webkit-scrollbar-track]:bg-transparent',
                  '[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:border-2 [&::-webkit-scrollbar-thumb]:border-solid [&::-webkit-scrollbar-thumb]:border-transparent [&::-webkit-scrollbar-thumb]:bg-newt-bg-active [&::-webkit-scrollbar-thumb]:bg-clip-padding',
                  '[&::-webkit-scrollbar-thumb:hover]:bg-newt-text-muted [&::-webkit-scrollbar-thumb:hover]:bg-clip-padding'
                )
              : 'max-h-80'
          "
        >
          <!-- Typeahead matches the label, not the description. -->
          <SelectItem
            v-for="(option, index) of options"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            :text-value="option.label"
            :aria-describedby="
              option.description && !$slots.item
                ? `${id}-description-${index}`
                : undefined
            "
            :class="itemClassName"
          >
            <!--
              A row drawn by the caller is the option's name as a whole: the
              text of everything in it, with no description id left dangling.
            -->
            <SelectItemText
              v-if="$slots.item"
              as="div"
              class="flex min-w-0 flex-1 items-center gap-[var(--newt-space-2)]"
            >
              <slot
                name="item"
                :option="option"
                :index="index"
                :selected="option.value === selected"
              />
            </SelectItemText>
            <template v-else>
              <span
                v-if="option.icon || option.emoji"
                aria-hidden="true"
                class="flex h-[18px] w-[18px] shrink-0 items-center justify-center text-[length:var(--newt-font-size-md)] leading-none text-newt-text-secondary"
              >
                <component :is="option.icon" v-if="option.icon" />
                <template v-else>{{ option.emoji }}</template>
              </span>
              <span class="flex min-w-0 flex-1 flex-col gap-[2px]">
                <SelectItemText class="truncate">
                  {{ option.label }}
                </SelectItemText>
                <span
                  v-if="option.description"
                  :id="`${id}-description-${index}`"
                  class="truncate text-[length:var(--newt-font-size-xs)] text-newt-text-muted"
                >
                  <slot
                    name="item-description"
                    :option="option"
                    :index="index"
                    :selected="option.value === selected"
                  >
                    {{ option.description }}
                  </slot>
                </span>
              </span>
            </template>
            <!--
              Only the settings menu ticks a row. In a message the choice is
              submitted rather than kept, so there is no standing selection for
              a tick to be about.
            -->
            <SelectItemIndicator
              v-if="variant === 'settings'"
              class="ms-auto flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[var(--newt-radius-full)] bg-newt-brand text-newt-on-accent"
            >
              <svg viewBox="0 0 24 24" class="h-[14px] w-[14px]">
                <path
                  fill="none"
                  stroke="currentColor"
                  stroke-width="3"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="m6 12.5 4 4 8-9"
                />
              </svg>
            </SelectItemIndicator>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

<style>
@keyframes newt-select-menu-in {
  from {
    opacity: 0;
    scale: 0.98;
  }
}
@keyframes newt-select-menu-out {
  to {
    opacity: 0;
    scale: 0.98;
  }
}
</style>
