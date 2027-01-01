export type Theme = 'light' | 'dark'

type ThemeToggleProps = {
  theme: Theme
  onToggleTheme: () => void
}

export default function ThemeToggle({
  theme,
  onToggleTheme,
}: ThemeToggleProps) {
  const nextTheme = theme === 'light' ? 'dark' : 'light'

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggleTheme}
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === 'dark'}
    >
      {theme === 'light' ? '🌙 Dark mode' : '☀️ Light mode'}
    </button>
  )
}
