'use client'

import { useState } from 'react'
import { WritingTaskList } from '@/components/writing/WritingTaskList'
import { useRouter } from 'next/navigation'

export default function WritingDashboardPage() {
  const router = useRouter()

  return (
    <div className="container mx-auto py-8">
      <WritingTaskList onSelectTask={(id) => router.push(`/writing/${id}`)} />
    </div>
  )
}
