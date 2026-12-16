import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { DARK_QUERY, readStoredTheme, resolveTheme, THEME_KEY, ThemeContext } from './theme'
import type { ThemeMode } from './theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(readStoredTheme)

  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // приватный режим или переполнение хранилища — тема останется до перезагрузки
    }
  }, [theme])

  // Следим за системной темой, только пока выбран режим «как в системе»
  useEffect(() => {
    if (theme !== 'system') return
    const media = window.matchMedia(DARK_QUERY)
    const onChange = () => {
      document.documentElement.dataset.theme = resolveTheme('system')
    }
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [theme])

  const value = useMemo(() => ({ theme, setTheme }), [theme])
  return <ThemeContext value={value}>{children}</ThemeContext>
}
