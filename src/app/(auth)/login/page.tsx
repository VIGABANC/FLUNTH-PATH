import Link from 'next/link'
import { login, signInWithGoogle } from '../actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>
}) {
  const resolvedSearchParams = await searchParams

  return (
    <main className="flex-1 flex flex-col md:flex-row min-h-screen h-full overflow-hidden bg-background text-on-background font-body-md antialiased">
      {/* Left Side: Branding / Visual (Hidden on mobile) */}
      <div className="hidden md:flex md:w-1/2 bg-surface-container-low flex-col justify-between p-3xl relative overflow-hidden select-none">
        {/* Decorative Elements */}
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-fixed rounded-full mix-blend-multiply filter blur-3xl opacity-70"></div>
        <div className="absolute top-1/2 -right-24 w-72 h-72 bg-secondary-fixed rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
        
        <div className="relative z-10 flex items-center gap-sm mb-2xl text-start">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-[20px] font-semibold">school</span>
          </div>
          <span className="font-headline-md text-headline-md font-bold text-primary">FluentPath</span>
        </div>
        
        <div className="relative z-10 max-w-md mt-auto text-start">
          <h1 className="font-display-lg text-display-lg text-on-surface mb-md">Master languages with AI precision.</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant">Your personalized journey to fluency starts here. Focus, practice, and achieve your linguistic goals.</p>
        </div>
        
        {/* Abstract pattern placeholder */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-[0.03] dark:opacity-10" style={{ backgroundImage: "url('data:image/svg+xml;utf8,<svg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" xmlns=\"http://www.w3.org/2000/svg\"><circle cx=\"2\" cy=\"2\" r=\"1\" fill=\"currentColor\"/></svg>')", backgroundSize: "20px 20px" }}></div>
      </div>
      
      {/* Right Side: Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-gutter bg-surface relative z-10">
        <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-md border border-outline-variant p-2xl">
          {/* Mobile Logo */}
          <div className="md:hidden flex items-center gap-sm mb-xl justify-center">
            <span className="material-symbols-outlined text-primary text-3xl font-semibold">school</span>
            <span className="font-headline-md text-headline-md font-bold text-primary">FluentPath</span>
          </div>
          
          <div className="text-center md:text-left mb-xl">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-xs">Welcome back</h2>
            <p className="font-body-sm text-body-sm text-on-surface-variant">Please enter your details to sign in.</p>
          </div>
          
          <form className="space-y-md" method="POST">
            {/* Email Input */}
            <div>
              <Label className="block font-label-md text-label-md text-on-surface mb-xs" htmlFor="email">Email</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline text-xl">mail</span>
                </div>
                <input 
                  className="block w-full pl-10 pr-3 py-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" 
                  id="email" 
                  name="email" 
                  placeholder="you@example.com" 
                  required 
                  type="email"
                />
              </div>
            </div>
            
            {/* Password Input */}
            <div>
              <Label className="block font-label-md text-label-md text-on-surface mb-xs" htmlFor="password">Password</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-outline text-xl">lock</span>
                </div>
                <input 
                  className="block w-full pl-10 pr-10 py-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" 
                  id="password" 
                  name="password" 
                  placeholder="••••••••" 
                  required 
                  type="password"
                />
              </div>
            </div>

            {/* Options Row */}
            <div className="flex items-center justify-between mt-sm">
              <div className="flex items-center">
                <input 
                  id="remember-me" 
                  name="remember-me" 
                  type="checkbox" 
                  className="h-4 w-4 text-primary focus:ring-primary border-outline-variant rounded cursor-pointer bg-surface-container-lowest" 
                />
                <label htmlFor="remember-me" className="ml-2 block font-body-sm text-body-sm text-on-surface-variant cursor-pointer">
                  Remember for 30 days
                </label>
              </div>
              <div className="text-sm">
                <Link href="/forgot-password" className="font-label-md text-label-md text-primary hover:text-on-primary-fixed-variant transition-colors">
                  Forgot Password?
                </Link>
              </div>
            </div>

            {resolvedSearchParams.error && (
              <p className="text-sm text-error bg-error-container/10 p-3 rounded-lg border border-error/20">{resolvedSearchParams.error}</p>
            )}
            {resolvedSearchParams.message && (
              <p className="text-sm text-success bg-success-container/10 p-3 rounded-lg border border-success/20">{resolvedSearchParams.message}</p>
            )}

            {/* Submit Button */}
            <div className="pt-sm">
              <button 
                formAction={login} 
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm font-label-md text-label-md text-on-primary bg-primary hover:bg-surface-tint focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors cursor-pointer active:scale-[0.98]" 
                type="submit"
              >
                Sign in
              </button>
            </div>
          </form>
          
          <div className="mt-lg">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-outline-variant"></div>
              </div>
              <div className="relative flex justify-center font-body-sm text-body-sm">
                <span className="px-2 bg-surface-container-lowest text-on-surface-variant">Or continue with</span>
              </div>
            </div>
            
            <div className="mt-lg">
              <form>
                <button 
                  formAction={signInWithGoogle} 
                  className="w-full flex items-center justify-center gap-2 py-2 px-4 border border-outline-variant rounded-lg shadow-sm bg-surface-container-lowest font-label-md text-label-md text-on-surface hover:bg-surface-container-low focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors cursor-pointer"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                  </svg>
                  Sign in with Google
                </button>
              </form>
            </div>
          </div>
          
          <p className="mt-xl text-center font-body-sm text-body-sm text-on-surface-variant">
            Don't have an account?{' '}
            <Link href="/register" className="font-label-md text-label-md text-primary hover:text-on-primary-fixed-variant transition-colors">
              Create Account
            </Link>
          </p>
        </div>
      </div>
    </main>
  )
}

