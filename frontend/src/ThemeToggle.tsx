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
      {theme === 'light' ? (
        <>
          <span aria-hidden="true">🌙 </span>
          Dark mode
        </>
      ) : (
        <>
          <span aria-hidden="true">☀️ </span>
          Light mode
        </>
      )}
    </button>
  )
}
