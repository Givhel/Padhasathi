'use client'

const motivations = [
  { msg: "Your students practiced 340 questions this week. That's your impact.", icon: '🎯' },
  { msg: "A great teacher doesn't just teach. They transform. Keep going.", icon: '🌟' },
  { msg: "Check who needs attention today — one nudge can change a result.", icon: '💡' },
  { msg: "Behind every CEE topper is a teacher who never gave up on them.", icon: '💪' },
  { msg: "Small consistent effort from students starts with consistent guidance from you.", icon: '🔥' },
  { msg: "Teaching is the profession that creates all other professions.", icon: '👑' },
]

function PerformanceBar({ label, value, students, color }) {
  return (
    <div style={{ marginBottom: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
        <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px' }}>{label}</span>
        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{value}% • {students} students</span>
      </div>
      <div style={{ background: 'var(--primary)', borderRadius: '50px', height: '10px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, background: value >= 70 ? 'var(--success)' : value >= 50 ? 'var(--accent-secondary)' : 'var(--danger)', borderRadius: '50px', transition: 'width 1s ease' }} />
      </div>
    </div>
  )
}

export default function TeacherOverview({ overview, sections, subject, teacherName, onViewSection }) {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  const mot = motivations[dayOfYear % motivations.length]
  const firstName = (teacherName || '').split(' ')[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const ov = overview || {}
  const cardS = { background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '20px' }

  const stats = [
    { icon: '👥', label: 'Total Students', value: ov.total_students || 0, color: '#60a5fa' },
    { icon: '🎯', label: 'Avg Accuracy', value: `${ov.avg_accuracy || 0}%`, color: '#00d4aa' },
    { icon: '✅', label: 'Active Today', value: ov.active_today || 0, color: '#4ade80' },
    { icon: '📋', label: 'Sections', value: ov.total_sections || 0, color: '#c084fc' },
    { icon: '📝', label: 'Questions This Week', value: (ov.questions_practiced_week || 0).toLocaleString(), color: '#f5a623' },
    { icon: '🔥', label: 'Avg Streak', value: `${ov.avg_streak || 0} days`, color: '#e94560' },
  ]

  return (
    <div style={{ animation: 'slideInUp 0.4s ease' }}>
      {/* Motivation */}
      <div style={{ ...cardS, marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 500 }}>{greeting}, {firstName}! 👋</p>
          <p style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.6, maxWidth: '520px' }}>{mot.msg}</p>
        </div>
        <div style={{ fontSize: '38px', flexShrink: 0, marginLeft: '16px', opacity: 0.85 }}>{mot.icon}</div>
      </div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '24px' }}>
        {stats.map((s, i) => (
          <div key={i} style={cardS}>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{s.icon} {s.label}</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, color: s.color }}>{s.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '24px' }}>
        {/* Top Performers */}
        <div style={cardS}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>🏆 Top Performers</div>
          {ov.top_performer ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'rgba(0,212,170,0.06)', border: '1px solid rgba(0,212,170,0.15)', borderRadius: '10px' }}>
              <span style={{ fontSize: '24px' }}>🥇</span>
              <div>
                <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{ov.top_performer.name}</div>
                <div style={{ color: 'var(--success)', fontSize: '13px' }}>{ov.top_performer.accuracy}% accuracy • 🔥 {ov.top_performer.streak}d streak</div>
              </div>
            </div>
          ) : <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>No data yet</p>}
        </div>

        {/* Needs Attention */}
        <div style={cardS}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>⚠️ Needs Attention</div>
          {(ov.needs_attention || []).slice(0, 3).map((s, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: i < 2 ? '1px solid var(--card-border)' : 'none' }}>
              <div>
                <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px' }}>{s.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{s.section}</div>
              </div>
              <span style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: 700 }}>{s.accuracy}%</span>
            </div>
          ))}
          {(!ov.needs_attention || ov.needs_attention.length === 0) && <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>All students on track! 🎉</p>}
        </div>
      </div>

      {/* Section Performance */}
      <div style={cardS}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '20px' }}>📊 Section Performance — {subject?.charAt(0).toUpperCase() + subject?.slice(1)}</div>
        {sections.map((s, i) => (
          <PerformanceBar key={i} label={s.section_name} value={s.avg_accuracy} students={s.student_count} />
        ))}
        {sections.length > 0 && <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '8px' }}>Average: {Math.round(sections.reduce((a, s) => a + s.avg_accuracy, 0) / sections.length)}%</div>}
      </div>
    </div>
  )
}
