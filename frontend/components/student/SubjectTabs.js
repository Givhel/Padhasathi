'use client'

export default function SubjectTabs({ subjects, currentSubject, onSelect, questionCounts }) {
  const subjectConfig = {
    physics: { icon: '📚', label: 'Physics', color: '#60a5fa' },
    chemistry: { icon: '🧪', label: 'Chemistry', color: '#c084fc' },
    biology: { icon: '🧬', label: 'Biology', color: '#4ade80' },
    mathematics: { icon: '📐', label: 'Mathematics', color: '#f5a623' },
  }

  return (
    <div style={{
      display: 'flex',
      gap: '8px',
      padding: '4px',
      background: 'rgba(255,255,255,0.02)',
      borderRadius: 'var(--radius-lg)',
      border: '1px solid rgba(255,255,255,0.05)',
      flexWrap: 'wrap',
    }}>
      {subjects.map((subject) => {
        const config = subjectConfig[subject]
        const isActive = currentSubject === subject
        const count = questionCounts?.[subject] || 0

        return (
          <button
            key={subject}
            onClick={() => onSelect(subject)}
            style={{
              flex: 1,
              minWidth: '120px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-md)',
              background: isActive ? `${config.color}15` : 'transparent',
              border: isActive ? `1px solid ${config.color}30` : '1px solid transparent',
              color: isActive ? config.color : 'var(--text-muted)',
              fontSize: '14px',
              fontWeight: isActive ? 600 : 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              fontFamily: 'var(--font-body)',
            }}
            onMouseOver={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
                e.currentTarget.style.color = 'var(--text-secondary)'
              }
            }}
            onMouseOut={(e) => {
              if (!isActive) {
                e.currentTarget.style.background = 'transparent'
                e.currentTarget.style.color = 'var(--text-muted)'
              }
            }}
          >
            <span>{config.icon}</span>
            <span>{config.label}</span>
            {count > 0 && (
              <span style={{
                padding: '2px 8px',
                borderRadius: 'var(--radius-full)',
                background: isActive ? `${config.color}25` : 'rgba(255,255,255,0.05)',
                fontSize: '11px',
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
              }}>
                {count}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
