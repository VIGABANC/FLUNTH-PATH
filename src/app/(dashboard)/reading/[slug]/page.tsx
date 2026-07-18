import ReadingLabViewer from '@/components/reading/ReadingLabViewer'

type Params = { slug: string }

export default async function ReadingPassagePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params

  return (
    <div className="min-h-screen bg-muted/30 pt-6 px-4">
      <ReadingLabViewer passageSlug={slug} />
    </div>
  )
}
