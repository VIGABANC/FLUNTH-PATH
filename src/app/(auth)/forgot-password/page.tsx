import Link from 'next/link'
import { requestPasswordReset } from '../actions'
import { Label } from '@/components/ui/label'

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>
}) {
  const params = await searchParams
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-4 font-body-md antialiased text-on-background">
      <div className="w-full max-w-md bg-surface-container-lowest rounded-xl shadow-md border border-outline-variant p-2xl">
        <div className="text-center mb-xl">
          <h1 className="font-headline-md text-headline-md text-primary font-bold tracking-tight mb-xs">Reset password</h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">Enter your email. We will send reset instructions if an account exists.</p>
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
          
          {params.error && (
            <p className="text-sm text-error bg-error-container/10 p-3 rounded-lg border border-error/20">{params.error}</p>
          )}
          {params.message && (
            <p className="text-sm text-success bg-success-container/10 p-3 rounded-lg border border-success/20">{params.message}</p>
          )}
          
          <div className="pt-sm">
            <button 
              formAction={requestPasswordReset} 
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm font-label-md text-label-md text-on-primary bg-primary hover:bg-surface-tint focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors cursor-pointer active:scale-[0.98]" 
              type="submit"
            >
              Send reset link
            </button>
          </div>
        </form>
        <Link href="/login" className="block text-center mt-xl font-label-md text-label-md text-primary hover:text-on-primary-fixed-variant transition-colors">
          Back to sign in
        </Link>
      </div>
    </div>
  )
}

