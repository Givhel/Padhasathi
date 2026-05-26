'use client'

export default function StreakCounter({ streak = 0, milestone = null }) {
  const getMilestoneEmoji = (s) => {
    if (s >= 90) return '👑'
    if (s >= 60) return '💎'
    if (s >= 30) return '🔥'
    if (s >= 14) return '🏅'
    if (s >= 7) return '⚡'
    if (s >= 3) return '🌱'
    return '🔥'
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '14px 20px',
      background: streak > 0
        ? 'linear-gradient(135deg, rgba(245, 166, 35, 0.1) 0%, rgba(233, 69, 96, 0.05) 100%)'
        : 'rgba(255,255,255,0.02)',
      border: `1px solid ${streak > 0 ? 'rgba(245, 166, 35, 0.2)' : 'rgba(255,255,255,0.05)'}`,
      borderRadius: 'var(--radius-md)',
    }}>
      <span style={{
        fontSize: '28px',
        animation: streak > 0 ? 'firePulse 1.5s ease-in-out infinite' : 'none',
        display: 'inline-block',
      }}>
        {getMilestoneEmoji(streak)}
      </span>
      <div>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '22px',
          fontWeight: 700,
          color: streak > 0 ? '#f5a623' : 'var(--text-muted)',
        }}>
          {streak} Day{streak !== 1 ? 's' : ''}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--text-muted)',
          fontWeight: 500,
        }}>
          {milestone || (streak > 0 ? 'Keep going!' : 'Start your streak!')}
        </div>
      </div>
    </div>
  )
}
