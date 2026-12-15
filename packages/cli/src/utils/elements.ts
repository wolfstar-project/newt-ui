/**
 * Rewrites uses of a React or Vue registry component into its Custom Element.
 * It reads the import to learn what a file calls the component, so a `Button`
 * from another library is left alone, and it reports what it cannot translate
 * instead of guessing.
 */

import { findItem } from "./catalog.js"
import { COMPOUND, SINGLE } from "./elements-specs.js"

const compoundNames = new Map<string, string>(Object.entries(COMPOUND))

export interface ElementsRewrite {
  code: string
  /** What was rewritten, one line each; repeats are the caller's to collapse. */
  changes: string[]
  /** What the rewrite left for a person: props with no element equivalent. */
  review: string[]
}

interface ElementSpec {
  /** The registry item and the element's entry point: `@newtui/elements/<slug>`. */
  slug: string
  /** The exported component name, and the `.vue` file's name. */
  component: string
  tag: string
  /** Prop names (kebab-case) that the element spells differently. */
  rename: Readonly<Record<string, string>>
  /** Props the element has no equivalent for. */
  unsupported: readonly string[]
  /** A literal value of a prop that means "the default": the prop is dropped. */
  defaults: Readonly<Record<string, string>>
  /** Literal values the element does not accept, per prop (before renaming). */
  accepts: Readonly<Record<string, readonly string[]>>
  /** Flags the element reads by presence: a bound one needs a look. */
  flags: readonly string[]
  /** What a literal `prop="value"` loses, keyed `prop=value`. */
  notes: Readonly<Record<string, string>>
  /**
   * Set for the specs read from the catalog: one use the element cannot take
   * leaves every use of the component as written.
   */
  strict?: { attributes: ReadonlySet<string>; children: boolean }
}

const HANDWRITTEN: readonly ElementSpec[] = [
  {
    slug: "button",
    component: "Button",
    tag: "newt-button",
    rename: { "full-width": "full" },
    unsupported: [
      "as",
      "as-child",
      "href",
      "target",
      "rel",
      "emoji",
      "emoji-alt",
      "leading",
      "trailing",
      "launch-icon",
    ],
    defaults: {},
    accepts: { size: ["xs", "sm", "md", "lg"] },
    flags: [],
    notes: {
      "variant=link": "the link variant has no launch icon in the element",
    },
  },
  {
    slug: "badge",
    component: "Badge",
    tag: "newt-badge",
    rename: { variant: "tone" },
    unsupported: ["as-child"],
    defaults: { variant: "default" },
    accepts: {},
    flags: ["dot"],
    notes: {},
  },
]

/** The spec of a single-tag component, read from the element's attributes. */
function catalogSpec(slug: string, component: string): ElementSpec[] {
  const tag = `newt-${slug}`
  const element = findItem(slug)?.elements.find((item) => item.tag === tag)
  if (!element) return []
  return [
    {
      slug,
      component,
      tag,
      rename: {},
      unsupported: [],
      defaults: {},
      accepts: Object.fromEntries(
        element.attributes.flatMap(({ name, type }) => {
          const values = type.match(/(?<=")[^"|]*(?=")/g)
          return values ? [[name, values]] : []
        })
      ),
      flags: [],
      notes: {},
      strict: {
        attributes: new Set(element.attributes.map(({ name }) => name)),
        children: element.slots.includes(""),
      },
    },
  ]
}

const SPECS: readonly ElementSpec[] = [
  ...HANDWRITTEN,
  ...Object.entries(SINGLE).flatMap(([slug, component]) =>
    catalogSpec(slug, component)
  ),
]

/** Attributes any element takes, so they carry over as written. */
const GLOBAL =
  /^(?:class|class-name|id|style|key|ref|slot|title|role|dir|lang|tabindex|tab-index|hidden|data-.+|aria-.+|v-if|v-else|v-else-if|v-for|v-show)$/

/** Events the browser fires on any element. */
const NATIVE_EVENTS = new Set([
  "blur",
  "click",
  "contextmenu",
  "dblclick",
  "focus",
  "keydown",
  "keyup",
  "mouseenter",
  "mouseleave",
  "pointerdown",
  "pointerenter",
  "pointerleave",
  "pointerup",
])

/** A registry item's folder, optionally followed by its entry file. */
const UI_PATH =
  /(?:^|\/)ui\/([a-z-]+)(?:\/(?:index(?:\.[jt]sx?)?|[A-Za-z]+\.vue))?$/

const IMPORT =
  /import\s+(?:(?<named>\{[^}]*\})|(?<default>[A-Za-z_$][\w$]*))\s+from\s+(?<quote>["'])(?<source>[^"']+)\k<quote>[ \t]*;?/g

const kebab = (name: string) =>
  name.replaceAll(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase()

interface Found {
  spec: ElementSpec
  local: string
  /** The import statement that brought it in. */
  statement: string
}

/** Resolves the imports of a file to the components it can rewrite. */
function findImports(source: string): Found[] {
  const found: Found[] = []
  for (const match of source.matchAll(IMPORT)) {
    const slug = UI_PATH.exec(match.groups?.source ?? "")?.[1]
    const spec = SPECS.find((candidate) => candidate.slug === slug)
    if (!spec) continue
    const statement = match[0]
    const named = match.groups?.named
    if (named) {
      for (const part of named.slice(1, -1).split(",")) {
        const [imported, , local] = part.trim().split(/\s+/)
        if (imported === spec.component) {
          found.push({ spec, local: local ?? imported, statement })
        }
      }
    } else if (match.groups?.default && statement.includes(".vue")) {
      found.push({ spec, local: match.groups.default, statement })
    }
  }
  return found
}

/**
 * The end of the opening tag that starts at `from` (just after the name): the
 * index of its closing `>`. Braces and quotes can hold a `>` (`=>`, `a > b`).
 */
function tagEnd(source: string, from: number): number {
  let depth = 0
  let quote = ""
  for (let index = from; index < source.length; index += 1) {
    const char = source[index]
    if (quote) {
      if (char === "\\") index += 1
      else if (char === quote) quote = ""
    } else if (char === '"' || char === "'" || char === "`") quote = char
    else if (char === "{") depth += 1
    else if (char === "}") depth -= 1
    else if (char === ">" && depth <= 0) return index
  }
  return -1
}

interface Attribute {
  /** Where the name sits in the tag text, and its prefix (`:`, `v-bind:`). */
  start: number
  nameStart: number
  end: number
  /** The text from the name to the end of the value. */
  valueEnd: number
  prefix: string
  name: string
  /** The literal value, when it is a plain quoted string. */
  literal?: string
}

/** The attributes of an opening tag, found outside braces and quotes. */
function attributes(tag: string): Attribute[] {
  const list: Attribute[] = []
  let index = 0
  while (index < tag.length) {
    const char = tag[index] ?? ""
    if (char === "{") {
      // A `{...spread}`: skip to its matching brace.
      let depth = 0
      for (; index < tag.length; index += 1) {
        if (tag[index] === "{") depth += 1
        else if (tag[index] === "}" && --depth === 0) break
      }
      index += 1
      continue
    }
    if (!/\s/.test(tag[index - 1] ?? "") || !/[A-Za-z:@#.]/.test(char)) {
      index += 1
      continue
    }
    const start = index
    while (index < tag.length && !/[\s=/>]/.test(tag[index] ?? "")) index += 1
    const full = tag.slice(start, index)
    const prefix = /^(?:v-bind:|[:@#.])/.exec(full)?.[0] ?? ""
    const attribute: Attribute = {
      start,
      nameStart: start + prefix.length,
      end: index,
      valueEnd: index,
      prefix,
      name: full.slice(prefix.length),
    }
    if (tag[index] === "=") {
      const open = tag[index + 1]
      if (open === '"' || open === "'") {
        const close = tag.indexOf(open, index + 2)
        attribute.valueEnd = close === -1 ? tag.length : close + 1
        if (prefix === "") attribute.literal = tag.slice(index + 2, close)
      } else if (open === "{") {
        let depth = 0
        let cursor = index + 1
        for (; cursor < tag.length; cursor += 1) {
          if (tag[cursor] === "{") depth += 1
          else if (tag[cursor] === "}" && --depth === 0) break
        }
        attribute.valueEnd = cursor + 1
        const inner = tag.slice(index + 2, cursor).trim()
        const string = /^(["'])(.*)\1$/.exec(inner)
        if (string?.[2] !== undefined && !/["'`{]/.test(string[2])) {
          attribute.literal = string[2]
        }
      }
      index = attribute.valueEnd
    }
    list.push(attribute)
  }
  return list
}

/** Why one opening tag cannot become a catalog element; empty when it can. */
function blockers(tag: string, spec: ElementSpec, body: string): string[] {
  const { strict } = spec
  if (!strict) return []
  const reasons: string[] = []
  if (/\{\s*\.\.\.|\sv-bind=/.test(tag)) reasons.push("it spreads props")
  if (body.trim() && !strict.children) {
    reasons.push(`${spec.tag} takes no children`)
  }
  for (const attribute of attributes(tag)) {
    const name = kebab(attribute.name)
    const event = attribute.prefix === "@" ? name : /^on-(.+)$/.exec(name)?.[1]
    if (event !== undefined) {
      if (!NATIVE_EVENTS.has(event.replaceAll("-", ""))) {
        reasons.push(`${attribute.name} is not an event of ${spec.tag}`)
      }
    } else if (!strict.attributes.has(name) && !GLOBAL.test(name)) {
      reasons.push(`${spec.tag} has no ${name} attribute`)
    } else if (
      attribute.literal !== undefined &&
      spec.accepts[name]?.includes(attribute.literal) === false
    ) {
      reasons.push(`${name}="${attribute.literal}" is not a value of it`)
    }
  }
  return reasons
}

/** The components of a file whose every use an element can take. */
function rewritable(
  source: string,
  found: readonly Found[],
  review: string[]
): Found[] {
  return found.filter(({ spec, local }) => {
    const reasons: string[] = []
    for (const match of source.matchAll(
      new RegExp(`<${escape(local)}(?=[\\s/>])`, "g")
    )) {
      const from = match.index + match[0].length
      const end = tagEnd(source, from)
      if (end === -1) continue
      const close =
        source[end - 1] === "/" ? -1 : source.indexOf(`</${local}`, end)
      const body = close === -1 ? "" : source.slice(end + 1, close)
      reasons.push(...blockers(source.slice(from, end), spec, body))
    }
    // Vue also accepts `<action-row>` for an imported `ActionRow`. The tag
    // rewrite only knows the name as written, so a kebab-case use would be
    // left behind with its import gone.
    const dashed = kebab(local)
    if (dashed.includes("-") && source.includes(`<${dashed}`)) {
      reasons.push(
        `it is also written as <${dashed}>, which only a person can move`
      )
    }
    for (const reason of new Set(reasons)) {
      review.push(`<${spec.component}> left as written: ${reason}`)
    }
    return reasons.length === 0
  })
}

/** Names the components of a file that only a person can move to elements. */
function reportCompound(source: string): string[] {
  const notes: string[] = []
  for (const match of source.matchAll(IMPORT)) {
    const slug = UI_PATH.exec(match.groups?.source ?? "")?.[1] ?? ""
    const names = compoundNames.get(slug)?.split(" ")
    if (!names) continue
    const imported = match.groups?.named
      ? match.groups.named
          .slice(1, -1)
          .split(",")
          .map((part) => part.trim().split(/\s+/)[0] ?? "")
      : [match.groups?.default ?? ""]
    for (const name of imported.filter((part) => names.includes(part))) {
      notes.push(
        `<${name}> is not rewritten: see https://newtui.dev/docs/components/${slug}`
      )
    }
  }
  return notes
}

/** Rewrites one opening tag's attributes; `tag` is everything after the name. */
function rewriteTag(tag: string, spec: ElementSpec, review: string[]): string {
  let output = ""
  let cursor = 0
  if (/\{\s*\.\.\.|\sv-bind=/.test(tag)) {
    review.push(
      `<${spec.component} {...props}> spreads props the element may not read`
    )
  }
  for (const attribute of attributes(tag)) {
    const name = kebab(attribute.name)
    if (spec.unsupported.includes(name)) {
      review.push(
        `<${spec.component} ${attribute.name}> has no element equivalent`
      )
      continue
    }
    const literal = attribute.literal
    const accepted = spec.accepts[name]
    if (accepted && literal !== undefined && !accepted.includes(literal)) {
      review.push(
        `<${spec.component} ${attribute.name}="${literal}"> is not a value of ${spec.tag}`
      )
    }
    if (literal !== undefined && spec.defaults[name] === literal) {
      // The default is what no attribute means; drop it and the space before it.
      output += tag.slice(cursor, attribute.start).replace(/\s+$/, "")
      cursor = attribute.valueEnd
      continue
    }
    const note =
      literal === undefined ? undefined : spec.notes[`${name}=${literal}`]
    if (note)
      review.push(`<${spec.component} ${attribute.name}="${literal}">: ${note}`)
    if (
      spec.flags.includes(name) &&
      literal === undefined &&
      attribute.valueEnd > attribute.end
    ) {
      review.push(
        `<${spec.component} ${attribute.name}> is bound; check that a false value turns it off`
      )
    }
    if (spec.strict?.attributes.has(name) === true && attribute.name !== name) {
      // `maxLength` is the attribute `max-length`.
      output += tag.slice(cursor, attribute.nameStart) + name
      cursor = attribute.end
    }
    if (
      spec.strict &&
      (name === "class" || name === "class-name" || name === "style")
    ) {
      review.push(
        `<${spec.component} ${attribute.name}> now styles the host element; check the layout`
      )
    }
    const renamed = spec.rename[name]
    if (renamed) {
      output += tag.slice(cursor, attribute.nameStart) + renamed
      cursor = attribute.end
      if (literal === undefined && attribute.valueEnd > attribute.end) {
        review.push(
          `<${spec.component} ${attribute.name}> is bound; check its values against ${spec.tag}'s`
        )
      }
    }
  }
  return output + tag.slice(cursor)
}

const escape = (name: string) => name.replaceAll("$", "\\$")

interface Edit {
  start: number
  end: number
  text: string
  change?: string
}

/**
 * One pass over the tags. An edit inside another (`trailing={<Badge />}` in a
 * `<Button>`) is left for the next pass, when the outer tag is already done.
 */
function rewriteTags(
  source: string,
  found: readonly Found[],
  review: string[],
  changes: string[]
): string {
  // An opening tag is replaced up to its `>`, which stays.
  const edits: Edit[] = []
  for (const { spec, local } of found) {
    const name = escape(local)
    for (const match of source.matchAll(
      new RegExp(`<${name}(?=[\\s/>])`, "g")
    )) {
      const from = match.index + match[0].length
      const end = tagEnd(source, from)
      if (end === -1) continue
      if (source[end - 1] !== "/") {
        const close = source.indexOf(`</${local}`, end)
        const body = close === -1 ? "" : source.slice(end, close)
        if (/<template\s[^>]*(?:#|v-slot)/.test(body)) {
          review.push(
            `<${spec.component}> has slot templates; the element's slots are not mapped`
          )
        }
      }
      edits.push({
        start: match.index,
        end,
        text: `<${spec.tag}${rewriteTag(source.slice(from, end), spec, review)}`,
        change: `<${local}> → <${spec.tag}>`,
      })
    }
    for (const match of source.matchAll(new RegExp(`</${name}\\s*>`, "g"))) {
      edits.push({
        start: match.index,
        end: match.index + match[0].length,
        text: `</${spec.tag}>`,
      })
    }
  }
  const kept: Edit[] = []
  for (const edit of edits.toSorted((a, b) => a.start - b.start)) {
    if (edit.start >= (kept.at(-1)?.end ?? 0)) kept.push(edit)
  }
  // From the end, so the offsets of the earlier edits hold.
  let code = source
  for (const edit of kept.toReversed()) {
    code = code.slice(0, edit.start) + edit.text + code.slice(edit.end)
    if (edit.change) changes.push(edit.change)
  }
  return code
}

/** The element a source file's registry components should become. */
export function rewriteElements(source: string): ElementsRewrite {
  const review = reportCompound(source)
  const typed = findImports(source).filter(({ spec, local }) => {
    // `<Button<T>>` is a generic call, which the tag scanner does not follow.
    const generic = new RegExp(`<${escape(local)}<`).test(source)
    if (generic)
      review.push(`<${spec.component}<…>> has type arguments; left as written`)
    return !generic
  })
  const found = rewritable(source, typed, review)
  if (found.length === 0) return { code: source, changes: [], review }

  const changes: string[] = []
  let code = source
  for (let pass = 0; pass < 4; pass += 1) {
    const next = rewriteTags(code, found, review, changes)
    if (next === code) break
    code = next
  }

  // Imports: the component's, replaced by the element's entry point. A name
  // still used somewhere else (`as={Button}`) keeps its import.
  const eol = source.includes("\r\n") ? "\r\n" : "\n"
  for (const { spec, local, statement } of found) {
    const entry = `import "@newtui/elements/${spec.slug}"`
    const stillUsed = new RegExp(`(?<![\\w$.])${escape(local)}(?![\\w$])`).test(
      code.replace(statement, "")
    )
    if (stillUsed) {
      review.push(`${local} is still used outside a tag; its import was kept`)
      code = code.replace(statement, () => `${statement}${eol}${entry}`)
      continue
    }
    const others = statement
      .match(/\{([^}]*)\}/)?.[1]
      ?.split(",")
      .map((part) => part.trim())
      .filter((part) => part && part.split(/\s+/)[0] !== spec.component)
    code = code.replace(statement, () =>
      others?.length
        ? `${statement.replace(/\{[^}]*\}/, () => `{ ${others.join(", ")} }`)}${eol}${entry}`
        : entry
    )
  }

  return { code, changes, review }
}
