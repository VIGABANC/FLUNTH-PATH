import { LoadingSkeleton, StateBlock } from "@/components/ui/state-block"

export default function DashboardLoading() {
  return (
    <div className="space-y-4">
      <StateBlock kind="loading" title="Loading your dashboard" description="Fetching your latest learning progress." />
      <LoadingSkeleton rows={5} />
    </div>
  )
}
