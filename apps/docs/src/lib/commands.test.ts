import { describe, expect, it } from "vitest"

import { commandVariants } from "./commands"

describe("commandVariants", () => {
  it("runs a package once with each package manager, npm first", () => {
    const variants = commandVariants({ _tag: "run", cmd: "newtui@latest init" })

    expect(variants.map((v) => v.text)).toEqual([
      "npx newtui@latest init",
      "pnpm dlx newtui@latest init",
      "yarn dlx newtui@latest init",
      "bunx newtui@latest init",
      "deno run -A npm:newtui@latest init",
      "vlx newtui@latest init",
      "vp dlx newtui@latest init",
      "nubx newtui@latest init",
      "nlx newtui@latest init",
      "upx newtui@latest init",
    ])
  })

  it("installs packages with each package manager's add command", () => {
    const variants = commandVariants({
      _tag: "install",
      packages: "zod @hookform/resolvers",
    })

    expect(variants.map((v) => v.text)).toEqual([
      "npm install zod @hookform/resolvers",
      "pnpm add zod @hookform/resolvers",
      "yarn add zod @hookform/resolvers",
      "bun add zod @hookform/resolvers",
      "deno add npm:zod npm:@hookform/resolvers",
      "vlt install zod @hookform/resolvers",
      "vp add zod @hookform/resolvers",
      "nub add zod @hookform/resolvers",
      "ni zod @hookform/resolvers",
      "upm add zod @hookform/resolvers",
    ])
  })
})
