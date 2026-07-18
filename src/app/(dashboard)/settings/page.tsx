import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import prisma from '@/lib/prisma'
import { ModeToggle } from '@/components/mode-toggle'
import { updateSettings } from './actions'

const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN']
const DAY_LABELS: Record<string, string> = {
  MON: 'M', TUE: 'T', WED: 'W', THU: 'T', FRI: 'F', SAT: 'S', SUN: 'S'
}

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>
}) {
  const params = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const profile = await prisma.userProfile.findUnique({ where: { id: user.id } })
  if (!profile) redirect('/onboarding')

  return (
    <div className="mx-auto max-w-container-max space-y-lg pb-16 animate-in fade-in">
      {/* Header */}
      <div className="text-start">
        <div className="inline-flex items-center gap-sm rounded-full bg-primary/10 px-3 py-1 font-label-md text-label-sm uppercase tracking-wider text-primary mb-sm">
          <span className="material-symbols-outlined text-[14px]">settings</span>
          Preferences
        </div>
        <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg text-on-surface dark:text-inverse-on-surface tracking-tight">Learning Settings</h1>
        <p className="mt-xs font-body-md text-body-md text-on-surface-variant">
          These settings are persisted on your authenticated learner profile.
        </p>
      </div>

      {/* Save/Error feedback */}
      {params.saved && (
        <div className="flex items-center gap-sm rounded-2xl border border-secondary/30 bg-secondary-container/10 p-md font-label-md text-label-md text-success">
          <span className="material-symbols-outlined text-success font-bold text-[20px]">check_circle</span>
          Settings saved successfully.
        </div>
      )}
      {params.error && (
        <div className="flex items-center gap-sm rounded-2xl border border-error/30 bg-error-container/10 p-md font-label-md text-label-md text-error">
          <span className="material-symbols-outlined text-error font-bold text-[20px]">error</span>
          Please check your settings and try again.
        </div>
      )}

      {/* Language & Learning Preferences */}
      <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm overflow-hidden text-start">
        <div className="p-lg border-b border-outline-variant bg-surface-container-low/50">
          <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-sm">
            <span className="material-symbols-outlined text-primary p-2 rounded-xl bg-primary/10">globe</span>
            Language & Learning
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">Control how content and explanations are presented.</p>
        </div>
        <form className="p-lg" method="POST">
          <div className="grid gap-md md:grid-cols-2 lg:grid-cols-3">
            <SettingSelect
              name="languagePref"
              label="Translation Language"
              defaultValue={profile.languagePref}
              options={[
                { value: 'NONE', label: 'No translation by default' },
                { value: 'ARABIC', label: 'Arabic (العربية)' },
                { value: 'FRENCH', label: 'French (Français)' },
              ]}
            />
            <SettingSelect
              name="explanationPref"
              label="Explanation Mode"
              defaultValue={profile.explanationPref}
              options={[
                { value: 'ENGLISH_FIRST', label: 'English first' },
                { value: 'BILINGUAL', label: 'Bilingual' },
                { value: 'TRANSLATION_FIRST', label: 'Translation first' },
              ]}
            />
            <SettingSelect
              name="pronunciationPref"
              label="Accent Preference"
              defaultValue={profile.pronunciationPref}
              options={[
                { value: 'MIXED', label: 'Mixed' },
                { value: 'BRITISH', label: 'British 🇬🇧' },
                { value: 'AMERICAN', label: 'American 🇺🇸' },
              ]}
            />
          </div>

          {/* Study Schedule */}
          <div className="mt-lg pt-lg border-t border-outline-variant">
            <h3 className="font-headline-sm text-[16px] text-on-surface flex items-center gap-sm mb-lg">
              <span className="material-symbols-outlined text-on-surface-variant">schedule</span>
              Study Schedule
            </h3>
            <div className="grid gap-md md:grid-cols-3">
              <div className="grid gap-sm">
                <label htmlFor="studyGoalMinutes" className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Daily Target (minutes)
                </label>
                <input
                  id="studyGoalMinutes"
                  name="studyGoalMinutes"
                  type="number"
                  min={5}
                  max={240}
                  defaultValue={profile.studyGoalMinutes}
                  className="block w-full px-4 py-2 h-12 border border-outline-variant rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow font-semibold"
                />
              </div>
              <div className="grid gap-sm">
                <label htmlFor="timezone" className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Timezone
                </label>
                <input
                  id="timezone"
                  name="timezone"
                  defaultValue={profile.timezone}
                  placeholder="e.g. Africa/Algiers"
                  className="block w-full px-4 py-2 h-12 border border-outline-variant rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
                />
              </div>
              <div className="grid gap-sm">
                <label htmlFor="reminderTime" className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant">
                  Daily Reminder (24h)
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-4 material-symbols-outlined text-on-surface-variant">notifications</span>
                  <input
                    id="reminderTime"
                    name="reminderTime"
                    placeholder="18:00"
                    defaultValue={profile.reminderTime ?? ''}
                    className="block w-full pl-11 pr-4 py-2 h-12 border border-outline-variant rounded-xl bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder-outline focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow"
                  />
                </div>
              </div>
            </div>

            {/* Study days pill-selector */}
            <div className="mt-lg">
              <fieldset>
                <legend className="font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant flex items-center gap-sm mb-lg">
                  <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                  Study Days
                </legend>
                <div className="flex flex-wrap gap-sm">
                  {days.map(day => {
                    const isChecked = profile.studyDays.includes(day)
                    return (
                      <label
                        key={day}
                        className="relative cursor-pointer"
                        aria-label={day}
                      >
                        <input
                          type="checkbox"
                          name="studyDays"
                          value={day}
                          defaultChecked={isChecked}
                          className="sr-only peer"
                        />
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-outline-variant bg-surface-container-lowest text-xs font-bold text-on-surface-variant transition-all peer-checked:bg-primary peer-checked:text-on-primary peer-checked:border-primary hover:border-primary/50 hover:text-on-surface cursor-pointer select-none">
                          {DAY_LABELS[day]}
                        </div>
                      </label>
                    )
                  })}
                </div>
              </fieldset>
            </div>
          </div>

          {/* Save button */}
          <div className="mt-lg pt-lg border-t border-outline-variant flex justify-end">
            <button 
              formAction={updateSettings} 
              className="inline-flex items-center justify-center bg-primary text-on-primary font-label-md text-label-md px-6 py-3 rounded-full hover:bg-primary-container transition-colors shadow-sm active:scale-95 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer"
            >
              Save Preferences
            </button>
          </div>
        </form>
      </section>

      {/* Theme */}
      <section className="rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-sm overflow-hidden text-start">
        <div className="p-lg border-b border-outline-variant bg-surface-container-low/50">
          <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-sm">
            <span className="material-symbols-outlined text-on-surface-variant p-2 rounded-xl bg-surface-container-high">dark_mode</span>
            Appearance
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
            Theme is stored locally in this browser and respects your system preference.
          </p>
        </div>
        <div className="p-lg flex items-center justify-between">
          <div>
            <p className="font-semibold text-on-surface">Dark / Light Mode</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">Toggle between dark, light, or system theme.</p>
          </div>
          <ModeToggle />
        </div>
      </section>

      {/* Data Rights */}
      <section className="rounded-2xl border border-error-container/20 bg-surface-container-lowest shadow-sm overflow-hidden text-start">
        <div className="p-lg border-b border-error-container/10 bg-error-container/5">
          <h2 className="font-headline-sm text-headline-sm text-on-surface flex items-center gap-sm">
            <span className="material-symbols-outlined text-error p-2 rounded-xl bg-error-container/10">delete</span>
            Data Rights
          </h2>
          <p className="font-body-sm text-body-sm text-on-surface-variant mt-xs">
            Manage your data in accordance with your right to access, export, and deletion.
          </p>
        </div>
        <div className="p-lg flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-on-surface">Export my data</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mt-xs">
              Download a copy of all your profile data, learning history, and flashcards.
            </p>
          </div>
          <button className="inline-flex items-center justify-center border border-outline-variant bg-surface-container-lowest text-on-surface font-label-md text-label-md px-6 py-3 rounded-full hover:bg-surface-container transition-colors shadow-sm active:scale-95 cursor-pointer">
            <span className="material-symbols-outlined me-2 text-[18px]">download</span>
            Request Export
          </button>
        </div>
        <div className="px-lg pb-lg flex flex-col gap-md sm:flex-row sm:items-center sm:justify-between border-t border-outline-variant pt-lg">
          <div>
            <p className="font-semibold text-error">Delete my account</p>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-sm mt-xs">
              Permanently deletes your account and all associated data. This cannot be undone.
            </p>
          </div>
          <button className="inline-flex items-center justify-center bg-error-container text-on-error-container font-label-md text-label-md px-6 py-3 rounded-full hover:bg-error-container/80 transition-colors shadow-sm active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer" disabled>
            <span className="material-symbols-outlined me-2 text-[18px]">delete_forever</span>
            Delete Account
          </button>
        </div>
      </section>
    </div>
  )
}

function SettingSelect({
  name,
  label,
  defaultValue,
  options,
}: {
  name: string
  label: string
  defaultValue: string
  options: { value: string; label: string }[]
}) {
  return (
    <div className="grid gap-sm">
      <label
        htmlFor={name}
        className="block font-label-md text-label-sm uppercase tracking-wider text-on-surface-variant"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={name}
          name={name}
          defaultValue={defaultValue}
          className="h-12 w-full appearance-none rounded-xl border border-outline-variant bg-surface-container-lowest px-4 pr-10 font-body-md text-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-shadow cursor-pointer"
        >
          {options.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant flex items-center">
          <span className="material-symbols-outlined text-[18px]">expand_more</span>
        </div>
      </div>
    </div>
  )
}

