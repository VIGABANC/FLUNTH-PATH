import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

export function LanguageText({
  lang,
  children,
  className,
}: {
  lang: "en" | "fr" | "ar" | string
  children: ReactNode
  className?: string
}) {
  const normalized = lang.toLowerCase()
  const rtl = normalized.startsWith("ar")

  return (
    <span
      lang={normalized}
      dir={rtl ? "rtl" : "ltr"}
      className={cn(rtl && "inline-block text-right leading-7", className)}
    >
      {children}
    </span>
  )
}
