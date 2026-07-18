'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const links = [
  { href: '/dashboard', label: 'Home', icon: 'dashboard' },
  { href: '/academy', label: 'Grammar', icon: 'menu_book' },
  { href: '/vocabulary', label: 'Vocab', icon: 'translate' },
  { href: '/ielts', label: 'IELTS', icon: 'school' },
]

export function MobileBottomNav() {
  const pathname = usePathname()
  const isActive = (href: string) => pathname === href || (href !== '/dashboard' && pathname.startsWith(`${href}/`))

  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-2 pb-2 pt-1 md:hidden bg-surface-container-low dark:bg-surface-container shadow-[0_-4px_15px_rgba(0,0,0,0.05)] rounded-t-xl border-t border-outline-variant" aria-label="Mobile primary navigation">
      {links.map((link) => {
        const active = isActive(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center justify-center py-1 px-3 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary rounded-xl active:scale-90',
              active ? 'bg-secondary-container text-on-secondary-container' : 'text-on-surface-variant hover:text-primary'
            )}
          >
            <span className={cn(
              "material-symbols-outlined text-[24px] transition-all",
              active ? "icon-fill" : ""
            )}>
              {link.icon}
            </span>
            <span className="font-label-md text-label-md mt-1 select-none">
              {link.label}
            </span>
          </Link>
        )
      })}
    </nav>
  )
}

