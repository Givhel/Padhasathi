'use client'

export default function TeacherSections({ sections, subject, onViewStudents, onViewLectures }) {
  const cardS = { background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '24px' }

  return (
    <div style={{ animation: 'slideInUp 0.4s ease' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>📋 My Sections</h2>

      {sections.length === 0 && (
        <div style={{ ...cardS, textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
          <p style={{ color: 'var(--text-muted)' }}>No sections assigned yet. Contact admin.</p>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '20px' }}>
        {sections.map((s, i) => (
          <div key={i} style={cardS}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '18px', fontWeight: 700, fontFamily: 'var(--font-display)' }}>{s.section_name}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>{s.stream} Stream • {s.student_count} Students</p>
              </div>
              <span style={{ fontSize: '11px', padding: '4px 10px', borderRadius: '50px', background: 'rgba(0,212,170,0.1)', color: 'var(--success)', fontWeight: 700 }}>{s.active_today}/{s.student_count} active</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
              {[
                { label: 'Accuracy', value: `${s.avg_accuracy}%`, color: s.avg_accuracy >= 70 ? 'var(--success)' : s.avg_accuracy >= 50 ? 'var(--accent-secondary)' : 'var(--danger)' },
                { label: 'Avg Streak', value: `${s.avg_streak}d`, color: '#60a5fa' },
                { label: 'Active', value: `${s.active_today}`, color: '#4ade80' },
                { label: 'Completion', value: `${s.completion_rate || 0}%`, color: '#c084fc' },
              ].map((st, j) => (
                <div key={j} style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{st.label}</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: st.color, fontFamily: 'var(--font-display)' }}>{st.value}</div>
                </div>
              ))}
            </div>

            {/* Bar */}
            <div style={{ background: 'var(--primary)', borderRadius: '50px', height: '8px', overflow: 'hidden', marginBottom: '16px' }}>
              <div style={{ height: '100%', width: `${s.avg_accuracy}%`, background: s.avg_accuracy >= 70 ? 'var(--success)' : s.avg_accuracy >= 50 ? 'var(--accent-secondary)' : 'var(--danger)', borderRadius: '50px', transition: 'width 1s ease' }} />
            </div>

            {s.top_student && <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>🏆 Top: <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{s.top_student.name}</span> — {s.top_student.accuracy}%</div>}

            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => onViewStudents(s.section_id)} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: 'rgba(0,212,170,0.08)', color: 'var(--success)', border: '1px solid rgba(0,212,170,0.2)', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>👥 Students</button>
              <button onClick={() => onViewLectures(s.section_id)} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: 'rgba(96,165,250,0.08)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.2)', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>📊 Lectures</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
