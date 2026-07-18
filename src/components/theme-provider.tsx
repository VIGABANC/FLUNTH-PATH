"use client"

import * as React from "react"

type Theme = "light" | "dark" | "system"

type ThemeContextValue = {
  theme: Theme
  resolvedTheme: "light" | "dark"
  setTheme: (theme: Theme) => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children, defaultTheme = "system" }: { children: React.ReactNode; defaultTheme?: Theme }) {
  const [theme, setThemeState] = React.useState<Theme>(defaultTheme)
  const [resolvedTheme, setResolvedTheme] = React.useState<"light" | "dark">("light")

  const applyTheme = React.useCallback((nextTheme: Theme) => {
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
    const nextResolvedTheme = nextTheme === "system" ? systemTheme : nextTheme

    document.documentElement.classList.toggle("dark", nextResolvedTheme === "dark")
    document.documentElement.style.colorScheme = nextResolvedTheme
    setResolvedTheme(nextResolvedTheme)
  }, [])

  React.useEffect(() => {
    const storedTheme = window.localStorage.getItem("theme") as Theme | null
    const initialTheme = storedTheme === "light" || storedTheme === "dark" || storedTheme === "system" ? storedTheme : defaultTheme
    setThemeState(initialTheme)
    applyTheme(initialTheme)
  }, [applyTheme, defaultTheme])

  React.useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      if (theme === "system") applyTheme("system")
    }

    media.addEventListener("change", handleChange)
    return () => media.removeEventListener("change", handleChange)
  }, [applyTheme, theme])

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      window.localStorage.setItem("theme", nextTheme)
      setThemeState(nextTheme)
      applyTheme(nextTheme)
    },
    [applyTheme]
  )

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const value = React.useContext(ThemeContext)

  if (!value) {
    throw new Error("useTheme must be used inside ThemeProvider")
  }

  return value
}
