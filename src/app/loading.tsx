import { LoadingSkeleton, StateBlock } from "@/components/ui/state-block"

export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-4 px-4 py-10">
      <StateBlock kind="loading" title="Loading FluentPath" description="Preparing your learning workspace." />
      <LoadingSkeleton rows={4} />
    </main>
  )
}
