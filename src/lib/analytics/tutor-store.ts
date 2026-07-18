import crypto from 'crypto'
import type { TutorMode, TutorReply } from './types'

type TutorStoredMessage = {
  id: string
  role: 'user' | 'assistant'
  content: string
  mode?: TutorMode
  createdAt: string
}

export type TutorStoredThread = {
  id: string
  userId: string
  title: string
  promptVersion: string
  summary: string
  messages: TutorStoredMessage[]
  createdAt: string
  updatedAt: string
}

const threads = new Map<string, TutorStoredThread>()

export function upsertTutorTurn(options: {
  userId: string
  threadId?: string
  mode: TutorMode
  message: string
  reply: TutorReply & { promptVersion: string }
}) {
  const now = new Date().toISOString()
  const thread = options.threadId && threads.get(options.threadId)?.userId === options.userId
    ? threads.get(options.threadId)!
    : {
        id: crypto.randomUUID(),
        userId: options.userId,
        title: summarizeTitle(options.message),
        promptVersion: options.reply.promptVersion,
        summary: '',
        messages: [],
        createdAt: now,
        updatedAt: now,
      }

  thread.messages.push({
    id: crypto.randomUUID(),
    role: 'user',
    content: options.message,
    mode: options.mode,
    createdAt: now,
  })
  thread.messages.push({
    id: crypto.randomUUID(),
    role: 'assistant',
    content: options.reply.answerMarkdown,
    createdAt: now,
  })
  thread.summary = summarizeThread(thread.messages)
  thread.updatedAt = now
  threads.set(thread.id, thread)
  return thread
}

export function listTutorThreads(userId: string) {
  return [...threads.values()]
    .filter(thread => thread.userId === userId)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .map(thread => ({
      id: thread.id,
      title: thread.title,
      summary: thread.summary,
      promptVersion: thread.promptVersion,
      messageCount: thread.messages.length,
      updatedAt: thread.updatedAt,
    }))
}

export function deleteTutorHistory(userId: string, threadId?: string) {
  let deleted = 0
  for (const [id, thread] of threads.entries()) {
    if (thread.userId !== userId) continue
    if (threadId && id !== threadId) continue
    threads.delete(id)
    deleted += 1
  }
  return deleted
}

export function clearTutorStoreForTests() {
  threads.clear()
}

function summarizeTitle(message: string) {
  const clean = message.replace(/\s+/g, ' ').trim()
  return clean.length > 52 ? `${clean.slice(0, 49)}...` : clean || 'Tutor conversation'
}

function summarizeThread(messages: TutorStoredMessage[]) {
  const lastUser = [...messages].reverse().find(message => message.role === 'user')
  return lastUser ? `Latest focus: ${summarizeTitle(lastUser.content)}` : 'No learner message yet.'
}
