import { LoadingSkeleton, StateBlock } from "@/components/ui/state-block"

export default function AdminLoading() {
  return (
    <div className="space-y-4">
      <StateBlock kind="loading" title="Loading admin console" description="Checking access and preparing operational data." />
      <LoadingSkeleton rows={5} />
    </div>
  )
}
