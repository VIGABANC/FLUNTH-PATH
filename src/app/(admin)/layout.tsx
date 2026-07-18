import { redirect } from 'next/navigation'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Bot, ClipboardList, History, LayoutDashboard, BookA, Type, Library, ShieldCheck, Upload, Users } from 'lucide-react'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.userProfile.findUnique({
    where: { id: user.id },
    select: { role: true, displayName: true }
  })

  if (!profile || !['ADMIN', 'EDITOR', 'REVIEWER', 'ADMINISTRATOR', 'CONTENT_EDITOR'].includes(profile.role)) {
    redirect('/dashboard') // Redirect non-admins to standard dashboard
  }

  const displayRole = profile.role === 'ADMIN'
    ? 'ADMINISTRATOR'
    : profile.role === 'EDITOR'
      ? 'CONTENT_EDITOR'
      : profile.role

  return (
    <div className="flex h-screen bg-muted/20">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card hidden md:flex flex-col">
        <div className="p-6">
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-primary mb-8">
            <Library className="h-6 w-6" />
            <span>FluentPath</span>
          </Link>
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2">
            Editorial Workflow
          </div>
          <nav className="space-y-1">
            <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
              Phase 10 Console
            </Link>
            <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
              Review Workflow
            </Link>
            <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <Upload className="h-4 w-4 text-muted-foreground" />
              Bulk Imports
            </Link>
            <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <Bot className="h-4 w-4 text-muted-foreground" />
              AI Operations
            </Link>
            <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <Users className="h-4 w-4 text-muted-foreground" />
              Users & Roles
            </Link>
            <Link href="/admin/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <History className="h-4 w-4 text-muted-foreground" />
              Audit History
            </Link>
            <Link href="/admin/ielts" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
              IELTS Content
            </Link>
            <Link href="/admin/vocabulary" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <BookA className="h-4 w-4 text-muted-foreground" />
              Vocabulary
            </Link>
            <Link href="/admin/verbs" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium hover:bg-muted text-foreground">
              <Type className="h-4 w-4 text-muted-foreground" />
              Verbs
            </Link>
          </nav>
        </div>
        <div className="mt-auto p-6 border-t border-border">
          <div className="text-sm font-medium">{profile.displayName || 'Editor'}</div>
          <div className="text-xs text-muted-foreground">{displayRole}</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
    </div>
  )
}
