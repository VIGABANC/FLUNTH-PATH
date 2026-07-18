"use client"

import { Button } from "@/components/ui/button"
import { StateBlock } from "@/components/ui/state-block"

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-10">
      <StateBlock
        kind="error"
        title="Something went wrong"
        description="The page could not finish loading. You can retry without losing your place."
        action={<Button onClick={reset}>Try again</Button>}
      />
    </main>
  )
}
