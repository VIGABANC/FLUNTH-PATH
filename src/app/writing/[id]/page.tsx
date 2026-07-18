'use client'

import { WritingTaskViewer } from '@/components/writing/WritingTaskViewer'
import { useRouter } from 'next/navigation'

export default function WritingTaskPage({ params }: { params: { id: string } }) {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <WritingTaskViewer
        taskId={params.id}
        onBack={() => router.push('/writing')}
      />
    </div>
  )
}
