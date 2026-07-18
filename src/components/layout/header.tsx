import Link from "next/link"
import { LogOut, User, Search, Bell, GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ModeToggle } from "@/components/mode-toggle"

export function Header() {
  return (
    <header className="bg-surface dark:bg-inverse-surface shadow-sm sticky top-0 z-40 w-full transition-colors duration-300 border-b border-outline-variant">
      <div className="flex justify-between items-center w-full px-margin-mobile md:px-lg max-w-container-max mx-auto h-16">
        {/* Mobile Branding (Visible only on small screens) */}
        <div className="md:hidden flex items-center gap-sm text-start">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary">
            <span className="material-symbols-outlined text-[20px] font-semibold">school</span>
          </div>
          <h1 className="font-headline-md text-headline-md font-bold text-primary tracking-tight">FluentPath</h1>
        </div>

        {/* Desktop Search */}
        <div className="hidden flex-1 md:flex items-center max-w-md">
          <div className="flex items-center bg-surface-container-low dark:bg-surface-container-highest rounded-full px-4 py-2 w-full border border-transparent focus-within:border-primary/50 focus-within:bg-surface-container-lowest transition-colors">
            <Search className="h-4 w-4 text-on-surface-variant mr-2" />
            <input 
              type="text" 
              placeholder="Search lessons, grammar..." 
              className="bg-transparent border-none focus:outline-none text-sm text-on-surface w-full placeholder:text-on-surface-variant"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-md">
          <ModeToggle />
          
          <button className="p-2 text-on-surface-variant hover:bg-surface-container rounded-full transition-colors relative cursor-pointer active:scale-95">
            <span className="material-symbols-outlined block text-[22px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full"></span>
          </button>
          
          <div className="h-6 w-[1px] bg-outline-variant mx-1"></div>

          <Button asChild variant="ghost" size="icon" className="rounded-full hover:bg-surface-container text-on-surface-variant hover:text-primary">
            <Link href="/profile">
              <User className="h-5 w-5" />
              <span className="sr-only">User profile</span>
            </Link>
          </Button>
          
          <form action="/auth/signout" method="post" className="flex">
            <Button type="submit" variant="ghost" size="icon" className="rounded-full text-on-surface-variant hover:text-error hover:bg-error-container/10">
              <LogOut className="h-5 w-5" />
              <span className="sr-only">Sign out</span>
            </Button>
          </form>
        </div>
      </div>
    </header>
  )
}

