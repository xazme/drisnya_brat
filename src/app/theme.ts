import { createContext, use } from 'react'

export type ThemeMode = 'system' | 'light' | 'dark'

export interface ThemeValue {
  theme: ThemeMode
  setTheme: (mode: ThemeMode) => void
}

export const THEME_KEY = 'admswi:theme:v1'
export const THEMES: readonly ThemeMode[] = ['system', 'light', 'dark']

export const DARK_QUERY = '(prefers-color-scheme: dark)'

export const ThemeContext = createContext<ThemeValue | null>(null)

export function readStoredTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    return THEMES.find((theme) => theme === stored) ?? 'system'
  } catch {
    return 'system'
  }
}

export function resolveTheme(mode: ThemeMode): 'light' | 'dark' {
  if (mode !== 'system') return mode
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

export function useTheme(): ThemeValue {
  const theme = use(ThemeContext)
  if (!theme) throw new Error('useTheme должен использоваться внутри ThemeProvider')
  return theme
}
