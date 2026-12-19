import { useTheme } from '../../core/theme/theme'
import type { ThemeMode } from '../../core/theme/theme'
import { Icon } from './Icon'
import type { IconName } from './Icon'

const OPTIONS: readonly (readonly [ThemeMode, IconName, string])[] = [
  ['system', 'monitor', 'Как в системе'],
  ['light', 'sun', 'Светлая тема'],
  ['dark', 'moon', 'Тёмная тема'],
]

export function ThemeSwitch() {
  const { theme, setTheme } = useTheme()
  return (
    <div className="segmented" role="group" aria-label="Тема оформления">
      {OPTIONS.map(([value, icon, label]) => (
        <button
          key={value}
          type="button"
          className="segmented__btn"
          aria-pressed={theme === value}
          aria-label={label}
          title={label}
          onClick={() => setTheme(value)}
        >
          <Icon name={icon} size={16} />
        </button>
      ))}
    </div>
  )
}
