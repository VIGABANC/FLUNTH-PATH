'use client'

import { useEffect, useState } from 'react'

interface Task {
  id: string
  title: string
  testType: string
  taskNumber: number | null
  minimumWords: number | null
  recommendedMinutes: number | null
}

export function WritingTaskList({ onSelectTask }: { onSelectTask: (taskId: string) => void }) {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/writing/tasks')
      .then(res => res.json())
      .then(data => {
        setTasks(data.tasks || [])
        setLoading(false)
      })
      .catch(err => {
        console.error(err)
        setLoading(false)
      })
  }, [])

  if (loading) return <div className="p-4 text-gray-500">Loading tasks...</div>

  return (
    <div className="space-y-4 p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold">Writing Practice Tasks</h2>
      {tasks.length === 0 ? (
        <div className="text-gray-500">No tasks available.</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {tasks.map(task => (
            <div
              key={task.id}
              className="p-6 bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-md cursor-pointer transition"
              onClick={() => onSelectTask(task.id)}
            >
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-semibold text-lg">{task.title}</h3>
                <span className="text-xs font-medium px-2 py-1 bg-blue-100 text-blue-800 rounded">
                  {task.testType}
                </span>
              </div>
              <p className="text-sm text-gray-600 mb-4">
                {task.taskNumber ? `Task ${task.taskNumber}` : 'General Writing'}
              </p>
              <div className="flex gap-4 text-sm text-gray-500">
                {task.minimumWords && (
                  <span>Min: {task.minimumWords} words</span>
                )}
                {task.recommendedMinutes && (
                  <span>Time: {task.recommendedMinutes} mins</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
