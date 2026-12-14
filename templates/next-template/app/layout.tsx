import type { Metadata } from "next"
import type { ReactNode } from "react"

import { NewtElements } from "./newt-elements"

import "@/app/globals.css"

export const metadata: Metadata = {
  title: "newt/ui — Next.js template",
  description:
    "Next.js starter with Discord-inspired newt/ui elements. Not affiliated with Discord Inc.",
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="newt-root">
        <NewtElements />
        {children}
      </body>
    </html>
  )
}
