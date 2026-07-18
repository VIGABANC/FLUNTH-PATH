import { SpeakingStudioClient } from '@/components/speaking/SpeakingStudioClient'

export default async function SpeakingTaskPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <SpeakingStudioClient slug={slug} />
}
