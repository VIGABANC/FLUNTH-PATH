import { ListeningActivityViewer } from '@/components/listening/ListeningActivityViewer'

export default async function ListeningActivityPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  return <ListeningActivityViewer slug={slug} />
}
