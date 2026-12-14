import { Tabs, TabsList, TabsTrigger } from "@/registry/bases/newt/ui/tabs"

/*
 * `variant="pill"` on the list fills the active tab instead of underlining
 * it, as in a friends list header.
 */
export default function TabsPillDemo() {
  return (
    <Tabs defaultValue="online">
      <TabsList variant="pill" aria-label="Friends">
        <TabsTrigger value="online">Online</TabsTrigger>
        <TabsTrigger value="all">All</TabsTrigger>
        <TabsTrigger value="pending">Pending</TabsTrigger>
        <TabsTrigger value="blocked" disabled>
          Blocked
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
