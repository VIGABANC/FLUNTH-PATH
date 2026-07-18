'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ensureUserProfile } from '@/lib/user-profile'

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return redirect('/login?error=' + encodeURIComponent('Invalid email or password.'))
  }

  revalidatePath('/', 'layout')
  redirect('/dashboard')
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get('email') as string,
    password: formData.get('password') as string,
  }

  const { data: authData, error } = await supabase.auth.signUp({
    ...data,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    }
  })

  if (error) {
    return redirect('/register?error=' + encodeURIComponent(error.message))
  }

  if (authData.user) await ensureUserProfile(authData.user)

  revalidatePath('/', 'layout')
  redirect('/login?message=Check your email to verify your account')
}

export async function signInWithGoogle() {
  const supabase = await createClient()
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/dashboard`,
      queryParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
  })

  if (error || !data.url) {
    return redirect('/login?error=' + encodeURIComponent('Google sign-in could not be started.'))
  }

  redirect(data.url)
}

export async function requestPasswordReset(formData: FormData) {
  const supabase = await createClient()
  const email = String(formData.get('email') ?? '')
  if (!email.includes('@')) {
    redirect('/forgot-password?error=' + encodeURIComponent('Enter a valid email address.'))
  }

  await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/reset-password`,
  })

  redirect('/forgot-password?message=' + encodeURIComponent('If an account exists, password reset instructions have been sent.'))
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  const password = String(formData.get('password') ?? '')
  const confirm = String(formData.get('confirm') ?? '')

  if (password.length < 8 || password !== confirm) {
    redirect('/reset-password?error=' + encodeURIComponent('Passwords must match and be at least 8 characters.'))
  }

  const { error } = await supabase.auth.updateUser({ password })
  if (error) {
    redirect('/reset-password?error=' + encodeURIComponent('The reset link is invalid or expired. Request a new one.'))
  }

  redirect('/login?message=' + encodeURIComponent('Password updated. Sign in with your new password.'))
}
