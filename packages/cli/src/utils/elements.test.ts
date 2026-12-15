import { describe, expect, it } from "vitest"

import { CATALOG, findItem } from "./catalog.js"
import { COMPOUND, SINGLE } from "./elements-specs.js"
import { rewriteElements } from "./elements.js"

describe("rewriteElements", () => {
  it("rewrites a React button and swaps its import for the element's", () => {
    const { code, changes, review } = rewriteElements(
      [
        `import { Button } from "@/components/ui/button"`,
        ``,
        `export const A = () => (`,
        `  <Button variant="danger" size="sm" fullWidth loading onClick={() => go(a > b)}>`,
        `    Delete`,
        `  </Button>`,
        `)`,
      ].join("\n")
    )
    expect(code).toBe(
      [
        `import "@newtui/elements/button"`,
        ``,
        `export const A = () => (`,
        `  <newt-button variant="danger" size="sm" full loading onClick={() => go(a > b)}>`,
        `    Delete`,
        `  </newt-button>`,
        `)`,
      ].join("\n")
    )
    expect(changes).toEqual(["<Button> → <newt-button>"])
    expect(review).toEqual([])
  })

  it("rewrites a Vue template, kebab and camel props alike", () => {
    const { code } = rewriteElements(
      [
        `<script setup lang="ts">`,
        `import Button from "@/components/ui/button/Button.vue"`,
        `</script>`,
        `<template>`,
        `  <Button :full-width="wide" variant="secondary">Save</Button>`,
        `  <Button fullWidth />`,
        `</template>`,
      ].join("\n")
    )
    expect(code).toContain(
      `<newt-button :full="wide" variant="secondary">Save</newt-button>`
    )
    expect(code).toContain(`<newt-button full />`)
    expect(code).toContain(`import "@newtui/elements/button"`)
    expect(code).not.toContain("Button.vue")
  })

  it("renames a badge's variant to tone and drops the default", () => {
    const { code } = rewriteElements(
      [
        `import { Badge } from "@/components/ui/badge"`,
        `<Badge variant="success" dot>Online</Badge>`,
        `<Badge variant="default">Plain</Badge>`,
      ].join("\n")
    )
    expect(code).toBe(
      [
        `import "@newtui/elements/badge"`,
        `<newt-badge tone="success" dot>Online</newt-badge>`,
        `<newt-badge>Plain</newt-badge>`,
      ].join("\n")
    )
  })

  it("keeps the other names an import brings in", () => {
    const { code } = rewriteElements(
      [
        `import { Button, buttonVariants } from "@/components/ui/button"`,
        `const cls = buttonVariants()`,
        `<Button>Go</Button>`,
      ].join("\n")
    )
    expect(code.split("\n")).toEqual([
      `import { buttonVariants } from "@/components/ui/button"`,
      `import "@newtui/elements/button"`,
      `const cls = buttonVariants()`,
      `<newt-button>Go</newt-button>`,
    ])
  })

  it("leaves a Button from another library alone", () => {
    const source = `import { Button } from "@mui/material"\n<Button>Go</Button>`
    expect(rewriteElements(source)).toEqual({
      code: source,
      changes: [],
      review: [],
    })
  })

  it("reports props the element has no equivalent for, and keeps them", () => {
    const { code, review } = rewriteElements(
      [
        `import { Button } from "@/components/ui/button"`,
        `<Button asChild href="/x" size="icon" {...rest}><a>Go</a></Button>`,
      ].join("\n")
    )
    expect(code).toContain(
      `<newt-button asChild href="/x" size="icon" {...rest}>`
    )
    expect(review).toEqual([
      "<Button {...props}> spreads props the element may not read",
      "<Button asChild> has no element equivalent",
      "<Button href> has no element equivalent",
      `<Button size="icon"> is not a value of newt-button`,
    ])
  })

  it("keeps the import when the name is used outside a tag", () => {
    const { code, review } = rewriteElements(
      [
        `import { Button } from "@/components/ui/button"`,
        `const Link = styled(Button)`,
        `<Button>Go</Button>`,
      ].join("\n")
    )
    expect(code.split("\n")[0]).toBe(
      `import { Button } from "@/components/ui/button"`
    )
    expect(code).toContain(`import "@newtui/elements/button"`)
    expect(review).toEqual([
      "Button is still used outside a tag; its import was kept",
    ])
  })

  it("is idempotent", () => {
    const once = rewriteElements(
      `import { Button } from "@/components/ui/button"\n<Button fullWidth>Go</Button>`
    ).code
    expect(rewriteElements(once).code).toBe(once)
  })

  it("rewrites a component nested in another's props", () => {
    const { code, review } = rewriteElements(
      [
        `import { Button } from "@/components/ui/button"`,
        `import { Badge } from "@/components/ui/badge"`,
        `<Button trailing={<Badge variant="success">x</Badge>}>Go</Button>`,
      ].join("\n")
    )
    expect(code).toBe(
      [
        `import "@newtui/elements/button"`,
        `import "@newtui/elements/badge"`,
        `<newt-button trailing={<newt-badge tone="success">x</newt-badge>}>Go</newt-button>`,
      ].join("\n")
    )
    expect(review).toContain("<Button trailing> has no element equivalent")
  })

  it("leaves a generic tag alone rather than half rewriting it", () => {
    const source = [
      `import { Button } from "@/components/ui/button"`,
      `<Button<"a"> href="x">Go</Button>`,
    ].join("\n")
    const result = rewriteElements(source)
    expect(result.code).toBe(source)
    expect(result.review).toHaveLength(1)
  })

  it("flags Vue slot templates, v-bind and a bound flag", () => {
    const { review } = rewriteElements(
      [
        `import Badge from "@/components/ui/badge/Badge.vue"`,
        `import Button from "@/components/ui/button/Button.vue"`,
        `<Badge :dot="unread" v-bind="$attrs">x</Badge>`,
        `<Button variant="link"><template #leading>i</template>Go</Button>`,
      ].join("\n")
    )
    expect(review).toEqual(
      expect.arrayContaining([
        "<Badge dot> is bound; check that a false value turns it off",
        "<Badge {...props}> spreads props the element may not read",
        "<Button> has slot templates; the element's slots are not mapped",
        `<Button variant="link">: the link variant has no launch icon in the element`,
      ])
    )
  })

  it("keeps a CRLF file's line endings", () => {
    const { code } = rewriteElements(
      `import { Button, buttonVariants } from "@/components/ui/button"\r\n<Button>Go</Button>\r\n`
    )
    expect(code).not.toMatch(/(?<!\r)\n/)
  })
})

describe("rewriteElements beyond button and badge", () => {
  it("rewrites a single-tag component whose props are all attributes", () => {
    const { code, review } = rewriteElements(
      [
        `import { Slider } from "@/components/ui/slider"`,
        `<Slider min={0} max={100} label="Volume" />`,
      ].join("\n")
    )
    expect(review).toEqual([])
    expect(code).toBe(
      [
        `import "@newtui/elements/slider"`,
        `<newt-slider min={0} max={100} label="Volume" />`,
      ].join("\n")
    )
  })

  it("leaves every use as written when one of them cannot be taken", () => {
    const source = [
      `import { Slider } from "@/components/ui/slider"`,
      `<Slider max={10} />`,
      `<Slider onValueChange={save} />`,
    ].join("\n")
    const result = rewriteElements(source)
    expect(result.code).toBe(source)
    expect(result.changes).toEqual([])
    expect(result.review).toEqual([
      "<Slider> left as written: onValueChange is not an event of newt-slider",
    ])
  })

  it("reports a component made of parts instead of rewriting it", () => {
    const source = [
      `import { Card, CardTitle } from "@/components/ui/card"`,
      `<Card><CardTitle>Hi</CardTitle></Card>`,
    ].join("\n")
    const result = rewriteElements(source)
    expect(result.code).toBe(source)
    expect(result.review).toEqual([
      "<Card> is not rewritten: see https://newtui.dev/docs/components/card",
      "<CardTitle> is not rewritten: see https://newtui.dev/docs/components/card",
    ])
  })

  it("knows every component of the catalog", () => {
    const known = new Set([...Object.keys(SINGLE), ...Object.keys(COMPOUND)])
    const unknown = CATALOG.filter(
      (item) =>
        item.type === "component" &&
        !known.has(item.name) &&
        !["badge", "button"].includes(item.name)
    ).map((item) => item.name)
    expect(unknown).toEqual([])
    for (const slug of Object.keys(SINGLE)) {
      expect(findItem(slug)?.elements.map((item) => item.tag)).toContain(
        `newt-${slug}`
      )
    }
  })

  it("leaves a Vue component alone when it is also written in kebab case", () => {
    const input = [
      `<script setup lang="ts">`,
      `import ActionRow from "@/components/ui/action-row/ActionRow.vue"`,
      `</script>`,
      `<template>`,
      `  <ActionRow />`,
      `  <action-row />`,
      `</template>`,
    ].join("\n")
    const { code, review } = rewriteElements(input)
    expect(code).toBe(input)
    expect(review.join("\n")).toContain("<action-row>")
  })
})
