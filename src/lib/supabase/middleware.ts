import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const url = request.nextUrl.clone()

  // Protected routes
  if (!user && (
    url.pathname.startsWith('/dashboard') ||
    url.pathname.startsWith('/academy') ||
    url.pathname.startsWith('/vocabulary') ||
    url.pathname.startsWith('/reading') ||
    url.pathname.startsWith('/flashcards') ||
    url.pathname.startsWith('/writing') ||
    url.pathname.startsWith('/listening') ||
    url.pathname.startsWith('/speaking') ||
    url.pathname.startsWith('/ielts/exam') ||
    url.pathname.startsWith('/analytics') ||
    url.pathname.startsWith('/ai-tutor') ||
    url.pathname.startsWith('/mistakes') ||
    url.pathname.startsWith('/placement') ||
    url.pathname.startsWith('/profile') ||
    url.pathname.startsWith('/settings')
  )) {
    // no user, potentially respond by redirecting the user to the login page
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Admin routes
  if (url.pathname.startsWith('/admin')) {
    if (!user) {
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    // Check if user is admin via database
    // We'd ideally store role in jwt custom claims, but for now we can redirect if they don't have access
    // Note: Database query in middleware is slow. In a real prod app, store role in user metadata
  }

  // Auth routes (redirect to dashboard if already logged in)
  if (user && (
    url.pathname === '/login' ||
    url.pathname === '/register'
  )) {
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
