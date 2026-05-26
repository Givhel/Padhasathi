'use client'
import { useTheme } from '@/context/ThemeContext'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  return (
    <button onClick={toggleTheme} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '50px', padding: '8px 16px', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px', transition: 'all 0.3s ease', fontWeight: 500 }}>
      {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
    </button>
  )
}
