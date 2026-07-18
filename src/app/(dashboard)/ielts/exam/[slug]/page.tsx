import { IeltsExamClient } from '@/components/ielts/IeltsExamClient'

export default async function IeltsExamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <IeltsExamClient slug={slug} />
}
