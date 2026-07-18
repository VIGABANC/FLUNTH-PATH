import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { Label } from '@/components/ui/label'
import { updateProfile } from './actions'

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.userProfile.findUnique({ where: { id: user.id } })
  if (!profile) redirect('/onboarding')

  return (
    <div className="mx-auto max-w-container-max space-y-lg animate-in fade-in pb-16">
      <div className="flex items-center gap-md text-start">
        <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-bold shadow-sm">
          {profile.displayName?.slice(0, 2).toUpperCase() || 'FP'}
        </div>
        <div>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface tracking-tight">Your Learner Profile</h1>
          <p className="mt-xs text-on-surface-variant font-body-lg text-body-lg">Manage your personal information and learning preferences.</p>
        </div>
      </div>

      <div className="grid gap-lg md:grid-cols-[1fr_320px]">
        {/* Main Profile Form */}
        <div className="space-y-md">
          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm overflow-hidden flex flex-col h-full text-start">
            <div className="p-lg border-b border-outline-variant bg-surface-container-low/50">
              <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-sm">
                <span className="material-symbols-outlined text-primary p-2 rounded-xl bg-primary/10">person</span>
                Personal Information
              </h2>
            </div>
            <div className="p-lg flex-1 flex flex-col">
              <form className="flex flex-col flex-1 gap-md">
                <div className="grid gap-sm">
                  <Label htmlFor="email" className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">Email Address</Label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 material-symbols-outlined text-on-surface-variant">mail</span>
                    <input 
                      id="email" 
                      value={profile.email} 
                      readOnly 
                      aria-describedby="email-note" 
                      className="block w-full pl-12 pr-4 py-3 border border-outline-variant rounded-xl bg-surface-container-low text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none cursor-not-allowed" 
                    />
                  </div>
                  <p id="email-note" className="text-label-sm text-on-surface-variant mt-xs">Email changes are managed by your authentication provider.</p>
                </div>
                
                <div className="grid gap-sm">
                  <Label htmlFor="displayName" className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">Display Name</Label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 material-symbols-outlined text-on-surface-variant">person</span>
                    <input 
                      id="displayName" 
                      name="displayName" 
                      defaultValue={profile.displayName ?? ''} 
                      className="block w-full pl-10 pr-3 py-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" 
                    />
                  </div>
                </div>
                
                <div className="grid gap-sm">
                  <Label htmlFor="avatarUrl" className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">Avatar URL</Label>
                  <div className="relative flex items-center">
                    <span className="absolute left-4 material-symbols-outlined text-on-surface-variant">link</span>
                    <input 
                      id="avatarUrl" 
                      name="avatarUrl" 
                      defaultValue={profile.avatarUrl ?? ''} 
                      className="block w-full pl-10 pr-3 py-2 border border-outline-variant rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow" 
                    />
                  </div>
                </div>
                
                <div className="pt-lg mt-auto border-t border-outline-variant flex items-center justify-between">
                  {params.saved ? (
                     <div className="flex items-center gap-sm font-label-md text-label-md text-success bg-secondary-container/10 px-4 py-2 rounded-xl border border-secondary/20">
                       <span className="material-symbols-outlined text-success font-bold text-[18px]">check_circle</span> Profile saved.
                     </div>
                  ) : <div />}
                  <button 
                    formAction={updateProfile} 
                    className="inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-sm active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>

        {/* Side Info */}
        <div className="space-y-md text-start">
          <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm overflow-hidden">
            <div className="p-lg border-b border-outline-variant bg-surface-container-low/50">
              <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-sm">
                <span className="material-symbols-outlined text-on-surface-variant p-2 rounded-xl bg-surface-container-high">verified_user</span>
                Account Status
              </h2>
            </div>
            <div className="p-lg flex flex-col gap-md">
              <div className="flex justify-between items-center border-b border-outline-variant pb-md last:border-0 last:pb-0">
                <span className="font-body-md text-body-md text-on-surface-variant">Role</span>
                <span className="rounded-md bg-primary/10 px-3 py-1 font-label-md text-label-sm text-primary uppercase">{profile.role}</span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant pb-md last:border-0 last:pb-0">
                <span className="font-body-md text-body-md text-on-surface-variant">Onboarding</span>
                <span className="font-body-md text-body-md font-bold flex items-center gap-sm">
                  {profile.onboardingDone ? <><span className="material-symbols-outlined text-success text-[18px] font-bold">check_circle</span> Complete</> : <><span className="material-symbols-outlined text-on-surface-variant text-[18px]">pending</span> Pending</>}
                </span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant pb-md last:border-0 last:pb-0">
                <span className="font-body-md text-body-md text-on-surface-variant">Placement</span>
                <span className="font-body-md text-body-md font-bold flex items-center gap-sm">
                  {profile.placementDone ? <><span className="material-symbols-outlined text-success text-[18px] font-bold">check_circle</span> Complete</> : <><span className="material-symbols-outlined text-on-surface-variant text-[18px]">pending</span> Pending</>}
                </span>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-primary-container/20 bg-surface-container-lowest shadow-sm overflow-hidden">
            <div className="p-lg border-b border-primary-container/10 bg-primary/5">
              <h2 className="font-headline-sm text-headline-sm text-primary flex items-center gap-sm">
                <span className="material-symbols-outlined text-on-primary bg-primary p-2 rounded-xl">school</span>
                Learning Path
              </h2>
            </div>
            <div className="p-lg flex flex-col gap-md">
              <div className="flex justify-between items-center border-b border-outline-variant pb-md last:border-0 last:pb-0">
                <span className="font-body-md text-body-md text-on-surface-variant">Current Level</span>
                <span className="font-display-lg text-headline-md font-black text-on-surface">{profile.cefrLevel}</span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant pb-md last:border-0 last:pb-0">
                <span className="font-body-md text-body-md text-on-surface-variant">Target Level</span>
                <span className="font-display-lg text-headline-md font-black text-primary">{profile.targetCefrLevel}</span>
              </div>
              <div className="flex justify-between items-center border-b border-outline-variant pb-md last:border-0 last:pb-0">
                <span className="font-body-md text-body-md text-on-surface-variant">Daily Goal</span>
                <span className="rounded-md bg-surface-container px-2 py-1 font-label-md text-label-md text-on-surface-variant">{profile.studyGoalMinutes} mins</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

