"use client"

import { Button } from "@/components/ui/button"
import { StateBlock } from "@/components/ui/state-block"

export default function AdminError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <StateBlock
      kind="unauthorized"
      title="Admin console unavailable"
      description="The console could not verify access or load its data. Retry after confirming your session."
      action={<Button onClick={reset}>Retry</Button>}
    />
  )
}
