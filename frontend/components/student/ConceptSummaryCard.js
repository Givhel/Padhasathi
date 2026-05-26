'use client'

const subjectColors = { physics: '#60a5fa', chemistry: '#c084fc', biology: '#4ade80', mathematics: '#f5a623' }
const subjectIcons = { physics: '📚', chemistry: '🧪', biology: '🧬', mathematics: '📐' }

export default function ConceptSummaryCard({ data, subject, chapterName, lectureNumber, lectureTitle, onStartPractice, questionsCount, allCompleted }) {
  const color = subjectColors[subject] || '#60a5fa'

  if (!data) return null

  return (
    <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '20px', overflow: 'hidden', animation: 'slideInUp 0.5s ease' }}>
      {/* Header */}
      <div style={{ padding: '20px 24px', background: `${color}08`, borderBottom: `1px solid ${color}15`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ padding: '4px 12px', borderRadius: '999px', background: `${color}15`, color, fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${color}25` }}>{subjectIcons[subject]} {subject}</span>
          <span style={{ color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 600 }}>{chapterName} — Lecture {lectureNumber}</span>
        </div>
        {allCompleted && <span style={{ padding: '4px 12px', borderRadius: '999px', background: 'rgba(0,212,170,0.1)', color: 'var(--success)', fontSize: '11px', fontWeight: 700 }}>✅ Completed</span>}
      </div>

      {/* Lecture Title */}
      <div style={{ padding: '20px 24px 0' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, marginBottom: '4px', color: 'var(--text-primary)' }}>{lectureTitle}</h3>
      </div>

      {/* Summary */}
      <div style={{ padding: '16px 24px' }}>
        <div style={{ fontSize: '11px', fontWeight: 700, color: color, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>📖 What You Learned Today</div>
        <p style={{ fontSize: '15px', lineHeight: 1.8, color: 'var(--text-primary)', marginBottom: '16px' }}>{data.summary_paragraph_1}</p>
        <p style={{ fontSize: '15px', lineHeight: 1.8, color: 'var(--text-primary)', marginBottom: '20px' }}>{data.summary_paragraph_2}</p>

        {data.key_formulas_display && (
          <div style={{ padding: '16px', background: 'var(--primary)', border: '1px solid var(--card-border)', borderRadius: '12px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>⚡ Key Formulas</div>
            <div style={{ fontSize: '14px', lineHeight: 1.8, color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', whiteSpace: 'pre-wrap' }}>{data.key_formulas_display}</div>
          </div>
        )}

        {data.real_world_example && (
          <div style={{ padding: '16px', background: 'var(--primary)', borderLeft: '3px solid var(--accent)', borderRadius: '0 12px 12px 0', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>🌍 Real World Connection</div>
            <p style={{ fontSize: '14px', lineHeight: 1.7, color: 'var(--text-primary)' }}>{data.real_world_example}</p>
          </div>
        )}

        {/* Closing line */}
        <div style={{ padding: '14px 20px', background: 'var(--primary)', border: '1px solid var(--card-border)', borderRadius: '12px', textAlign: 'center', fontSize: '15px', fontWeight: 600, color: 'var(--accent)', fontStyle: 'italic', marginBottom: '20px' }}>
          "{data.closing_line}"
        </div>

        {/* Start Practice */}
        {!allCompleted && (
          <button onClick={onStartPractice} style={{ width: '100%', padding: '16px', borderRadius: '12px', background: `linear-gradient(135deg, ${color}, ${color}cc)`, color: '#fff', fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)', border: 'none', cursor: 'pointer', boxShadow: `0 4px 20px ${color}30`, transition: 'all 0.3s' }}
          onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = `0 8px 30px ${color}40` }}
          onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = `0 4px 20px ${color}30` }}>
            Start Practice — {questionsCount} Questions →
          </button>
        )}
      </div>
    </div>
  )
}
