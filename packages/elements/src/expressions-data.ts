export type ExpressionKind = "gif" | "sticker" | "emoji"

export interface ExpressionCategory {
  id: string
  kind: ExpressionKind
  label: string
  glyph?: string
  iconSrc?: string
}

export interface ExpressionItem {
  id: string
  kind: ExpressionKind
  category: string
  label: string
  value: string
  keywords?: readonly string[]
  /** The emoji in the five skin tones, light to dark. */
  skins?: readonly string[]
  src?: string
  disabled?: boolean
}

export interface ExpressionSection {
  key: string
  label: string
  glyph?: string | undefined
  iconSrc?: string | undefined
  items: readonly ExpressionItem[]
}

export const valueOf = (item: ExpressionItem, tone: number) =>
  (tone === 0 ? undefined : item.skins?.[tone - 1]) ?? item.value

function matches(item: ExpressionItem, query: string) {
  const text = [item.label, ...(item.keywords ?? [])].join(" ").toLowerCase()
  return query
    .toLowerCase()
    .split(/[\s_:]+/u)
    .filter(Boolean)
    .every((word) => text.includes(word))
}

/** What the grid shows: the search results, or recents then categories. */
export function sectionsFor(
  items: readonly ExpressionItem[],
  categories: readonly ExpressionCategory[],
  recent: readonly string[],
  kind: ExpressionKind,
  query: string
): ExpressionSection[] {
  const ofKind = items.filter((item) => item.kind === kind)
  if (query.trim()) {
    const found = ofKind.filter((item) => matches(item, query))
    return found.length
      ? [{ key: "results", label: "Search results", items: found }]
      : []
  }
  const byId = new Map(ofKind.map((item) => [item.id, item]))
  const used = recent.flatMap((id) => byId.get(id) ?? [])
  const sections: ExpressionSection[] = used.length
    ? [{ key: "recent", label: "Recently used", glyph: "🕘", items: used }]
    : []
  for (const category of categories) {
    if (category.kind !== kind) continue
    const list = ofKind.filter((item) => item.category === category.id)
    if (list.length)
      sections.push({
        key: `category-${category.id}`,
        label: category.label,
        glyph: category.glyph,
        iconSrc: category.iconSrc,
        items: list,
      })
  }
  return sections
}
