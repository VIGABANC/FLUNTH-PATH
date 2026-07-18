import { NextResponse } from 'next/server'
import { getPhase11Catalogue } from '@/lib/ielts/phase11-catalog'

export async function GET() {
  return NextResponse.json(getPhase11Catalogue())
}
