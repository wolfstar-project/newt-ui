import { LitElement } from "lit"

/** Waits until every Lit element under `root`, shadow roots included, is idle. */
export async function settled(root: ParentNode = document.body) {
  const walk = async (node: ParentNode): Promise<void> => {
    for (const el of node.querySelectorAll("*")) {
      if (el instanceof LitElement) await el.updateComplete
      if (el.shadowRoot) await walk(el.shadowRoot)
    }
  }
  await walk(root)
  await walk(root)
}

/** Sets `body` to the markup and waits for it to render. */
export async function render(html: string) {
  document.body.innerHTML = html
  await settled()
}
