export const IELTS_EXAM_ASSISTANCE_BLOCKS = [
  'Tutor',
  'translation',
  'dictionary',
  'grammar correction',
  'answer feedback',
  'model answer before submission',
] as const

export function isAssistanceAllowed(lockedExamMode: boolean) {
  return !lockedExamMode
}

export function hasTimerExpired(expiresAt: string, now = new Date()) {
  return now.getTime() >= new Date(expiresAt).getTime()
}
