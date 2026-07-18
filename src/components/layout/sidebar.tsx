"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function Sidebar() {
  const pathname = usePathname()
  const links = [
    { name: "Dashboard", href: "/dashboard", icon: "dashboard" },
    { name: "Grammar", href: "/academy", icon: "menu_book" },
    { name: "Vocabulary", href: "/vocabulary", icon: "translate" },
    { name: "Reading", href: "/reading", icon: "auto_stories" },
    { name: "Listening", href: "/listening", icon: "headphones" },
    { name: "Speaking", href: "/speaking", icon: "forum" },
    { name: "Writing", href: "/writing", icon: "history_edu" },
    { name: "IELTS Prep", href: "/ielts", icon: "school" },
    { name: "Analytics", href: "/analytics", icon: "trending_up" },
    { name: "Achievements", href: "/achievements", icon: "military_tech" },
    { name: "AI Tutor", href: "/ai-tutor", icon: "psychology" },
    { name: "Profile", href: "/profile", icon: "person" },
    { name: "Settings", href: "/settings", icon: "settings" },
  ]
  const isActive = (href: string) => pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`))

  return (
    <aside className="hidden h-screen w-64 flex-col border-r border-outline-variant bg-surface-container-low dark:bg-surface-container md:flex p-4 select-none">
      <div className="flex items-center gap-sm mb-8 px-2 mt-2 text-start">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary">
          <span className="material-symbols-outlined text-[20px] font-semibold">school</span>
        </div>
        <span className="text-2xl font-bold text-primary tracking-tight">FluentPath</span>
      </div>
      
      <div className="flex-1 overflow-auto py-2 pr-2 custom-scrollbar">
        <nav className="flex flex-col gap-1">
          {links.map((link) => {
            const active = isActive(link.href)
            return (
              <Link
                key={link.name}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  active
                    ? "bg-primary text-on-primary shadow-sm"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                )}
              >
                <span className={cn(
                  "material-symbols-outlined text-[20px] transition-colors",
                  active ? "text-on-primary icon-fill" : "text-on-surface-variant"
                )}>
                  {link.icon}
                </span>
                {link.name}
              </Link>
            )
          })}
        </nav>
      </div>
      
      {/* Bottom User Area */}
      <div className="pt-4 border-t border-outline-variant mt-auto">
         <div className="flex items-center gap-3 px-2 py-2">
           <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
             ST
           </div>
           <div className="text-start">
             <p className="text-sm font-semibold text-on-surface leading-tight">Student</p>
             <p className="text-xs text-on-surface-variant">Pro Learner</p>
           </div>
         </div>
      </div>
    </aside>
  )
}

