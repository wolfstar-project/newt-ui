/*
 * A row whose input carries `data-newt-checkgroup-all` stands for the other
 * enabled rows of its `.newt-checkgroup`. Ticking it ticks them all and
 * clearing it clears them. While only some are ticked it is indeterminate:
 * the box draws a dash and a screen reader hears "mixed". `indeterminate` is
 * a DOM property with no attribute, which is why this takes a script; without
 * it the row is an ordinary checkbox.
 */
document.querySelectorAll(".newt-checkgroup").forEach((group) => {
  const all = group.querySelector("[data-newt-checkgroup-all]")
  if (all === null) return

  const rows = () =>
    [...group.querySelectorAll(".newt-checkgroup__input")].filter(
      (input) => input !== all && !input.disabled
    )

  function sync() {
    const options = rows()
    const ticked = options.filter((input) => input.checked).length
    all.checked = options.length > 0 && ticked === options.length
    all.indeterminate = ticked > 0 && ticked < options.length
  }

  group.addEventListener("change", (event) => {
    if (event.target === all) {
      for (const input of rows()) input.checked = all.checked
    }
    sync()
  })

  /*
   * A form reset restores the rows without a `change` event. The `reset`
   * event fires before the browser restores them, so the sync waits for the
   * next task: a microtask would still run before a reset the user clicked.
   */
  group.closest("form")?.addEventListener("reset", () => {
    setTimeout(sync, 0)
  })

  sync()
})
