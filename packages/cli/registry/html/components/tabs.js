/*
 * A press on a tab opens it. Arrow keys move to the next or previous tab and
 * open it (Right is "next" in a left-to-right list and "previous" in a
 * right-to-left one); Home and End go to the first and last tab. Disabled
 * tabs are skipped. Only the open tab is in the tab order. A tab with
 * aria-controls shows that panel and hides the panels of the other tabs.
 */
document.querySelectorAll(".newt-tabs").forEach((list) => {
  const tabs = () => [...list.querySelectorAll(".newt-tab")]
  const enabled = () =>
    tabs().filter(
      (tab) => !tab.disabled && tab.getAttribute("aria-disabled") !== "true"
    )
  const panelOf = (tab) => {
    const id = tab.getAttribute("aria-controls")
    return id ? document.getElementById(id) : null
  }

  const open = (target) => {
    tabs().forEach((tab) => {
      const active = tab === target
      tab.classList.toggle("newt-tab--active", active)
      tab.setAttribute("aria-selected", String(active))
      tab.tabIndex = active ? 0 : -1
      const panel = panelOf(tab)
      if (panel) panel.hidden = !active
    })
  }

  const current = tabs().find((tab) =>
    tab.classList.contains("newt-tab--active")
  )
  if (current) open(current)

  list.addEventListener("click", (event) => {
    const tab = event.target.closest(".newt-tab")
    if (tab && enabled().includes(tab)) open(tab)
  })

  /*
   * The browser leaves a half-hidden tab where it is when it takes focus;
   * scroll the list just far enough to show all of it. Only for keyboard
   * focus, so a press with the mouse does not move the page.
   */
  list.addEventListener("focusin", (event) => {
    const tab = event.target.closest(".newt-tab")
    if (tab && tab.matches(":focus-visible"))
      tab.scrollIntoView({ block: "nearest", inline: "nearest" })
  })

  list.addEventListener("keydown", (event) => {
    const items = enabled()
    const index = items.indexOf(event.target.closest(".newt-tab"))
    if (index < 0) return
    const forward = getComputedStyle(list).direction === "rtl" ? -1 : 1
    const step = { ArrowRight: forward, ArrowLeft: -forward }[event.key]
    let next = -1
    if (event.key === "Home") next = 0
    else if (event.key === "End") next = items.length - 1
    else if (step !== undefined)
      next = (index + step + items.length) % items.length
    if (next < 0) return
    event.preventDefault()
    items[next].focus()
    open(items[next])
  })
})
