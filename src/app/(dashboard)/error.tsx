"use client"

import { Button } from "@/components/ui/button"
import { StateBlock } from "@/components/ui/state-block"

export default function DashboardError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <StateBlock
      kind="error"
      title="Dashboard could not load"
      description="Your learning data is protected, but this view could not be prepared. Retry when you are ready."
      action={<Button onClick={reset}>Retry</Button>}
    />
  )
}
