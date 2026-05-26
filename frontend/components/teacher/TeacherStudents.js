'use client'
import { useState } from 'react'

function MiniBar({ value }) {
  const color = value >= 70 ? 'var(--success)' : value >= 50 ? 'var(--accent-secondary)' : 'var(--danger)'
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <div style={{ width: '80px', height: '6px', background: 'var(--primary)', borderRadius: '50px', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${value}%`, background: color, borderRadius: '50px' }} />
      </div>
      <span style={{ color, fontWeight: 700, fontSize: '14px' }}>{value}%</span>
    </div>
  )
}

function TrendBadge({ trend }) {
  const c = { improving: { icon: '↑', color: 'var(--success)', bg: 'rgba(0,212,170,0.1)' }, stable: { icon: '→', color: 'var(--accent-secondary)', bg: 'rgba(245,166,35,0.1)' }, declining: { icon: '↓', color: 'var(--danger)', bg: 'rgba(255,71,87,0.1)' } }[trend] || { icon: '→', color: 'var(--text-muted)', bg: 'var(--card-hover)' }
  return <span style={{ background: c.bg, color: c.color, padding: '3px 10px', borderRadius: '50px', fontSize: '12px', fontWeight: 700 }}>{c.icon} {trend}</span>
}

function StudentDetailModal({ detail, onClose, subject }) {
  if (!detail) return null
  const s = detail.subject_stats || {}
  const cardS = { background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '16px' }
  return (
    <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '20px', padding: '28px', maxWidth: '600px', width: '100%', maxHeight: '85vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: 'var(--text-primary)' }}>{detail.student?.name}</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{detail.student?.section} • {detail.student?.stream} Stream</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-muted)' }}>✕</button>
        </div>

        <div style={{ ...cardS, marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>{subject?.toUpperCase()} PERFORMANCE</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>
            {[
              { l: 'Accuracy', v: `${s.accuracy || 0}%`, c: (s.accuracy || 0) >= 70 ? 'var(--success)' : 'var(--danger)' },
              { l: 'Streak', v: `🔥 ${s.current_streak || 0}d`, c: '#f5a623' },
              { l: 'Attempted', v: s.total_attempted || 0, c: '#60a5fa' },
              { l: 'Correct', v: s.total_correct || 0, c: 'var(--success)' },
              { l: 'Weekly Score', v: `${s.weekly_score || 0}pts`, c: '#c084fc' },
              { l: 'Best Streak', v: `${s.longest_streak || 0}d`, c: '#e94560' },
            ].map((st, i) => (
              <div key={i} style={{ textAlign: 'center', padding: '8px', background: 'var(--primary)', borderRadius: '8px' }}>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{st.l}</div>
                <div style={{ fontSize: '16px', fontWeight: 700, color: st.c, marginTop: '4px' }}>{st.v}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ ...cardS, marginBottom: '16px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>LECTURE PERFORMANCE</div>
          {(detail.lecture_performance || []).map((l, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: i < (detail.lecture_performance?.length || 0) - 1 ? '1px solid var(--card-border)' : 'none' }}>
              <div>
                <div style={{ color: 'var(--text-primary)', fontSize: '14px', fontWeight: 600 }}>{l.chapter_name} — L{l.lecture_number || (i + 1)}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{l.lecture_title}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MiniBar value={l.accuracy || 0} />
                <span style={{ fontSize: '14px' }}>{l.completed ? '✅' : '⏳'}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          <div style={cardS}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--success)', marginBottom: '8px' }}>💪 Strong Topics</div>
            {(detail.strong_topics || []).map((t, i) => <div key={i} style={{ color: 'var(--text-primary)', fontSize: '13px', padding: '3px 0' }}>• {t}</div>)}
            {(!detail.strong_topics || detail.strong_topics.length === 0) && <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>—</p>}
          </div>
          <div style={cardS}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--danger)', marginBottom: '8px' }}>⚠️ Weak Topics</div>
            {(detail.weak_topics || []).map((t, i) => <div key={i} style={{ color: 'var(--text-primary)', fontSize: '13px', padding: '3px 0' }}>• {t}</div>)}
            {(!detail.weak_topics || detail.weak_topics.length === 0) && <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>—</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function TeacherStudents({ students, sections, selectedSection, onSelectSection, onViewDetail, studentDetail, selectedStudent, onCloseDetail, subject }) {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('accuracy')

  let filtered = [...students]
  if (search) filtered = filtered.filter(s => s.full_name.toLowerCase().includes(search.toLowerCase()))
  filtered.sort((a, b) => {
    if (sortBy === 'accuracy') return b.accuracy - a.accuracy
    if (sortBy === 'streak') return b.current_streak - a.current_streak
    if (sortBy === 'score') return b.weekly_score - a.weekly_score
    return a.full_name.localeCompare(b.full_name)
  })

  const thS = { padding: '10px 14px', textAlign: 'left', fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid var(--card-border)' }
  const tdS = { padding: '12px 14px', borderBottom: '1px solid var(--card-border)', fontSize: '14px', color: 'var(--text-primary)' }

  return (
    <div style={{ animation: 'slideInUp 0.4s ease' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>👥 Students</h2>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button onClick={() => onSelectSection(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--card-border)', background: !selectedSection ? 'var(--accent)' : 'var(--card-bg)', color: !selectedSection ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>All</button>
          {sections.map(s => (
            <button key={s.section_id} onClick={() => onSelectSection(s.section_id)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--card-border)', background: selectedSection === s.section_id ? 'var(--accent)' : 'var(--card-bg)', color: selectedSection === s.section_id ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>{s.section_name}</button>
          ))}
        </div>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'var(--card-bg)', color: 'var(--text-primary)', fontSize: '13px', cursor: 'pointer' }}>
          <option value="accuracy">Sort: Accuracy</option>
          <option value="streak">Sort: Streak</option>
          <option value="score">Sort: Weekly Score</option>
          <option value="name">Sort: Name</option>
        </select>
        <input placeholder="🔍 Search student..." value={search} onChange={e => setSearch(e.target.value)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'var(--card-bg)', color: 'var(--text-primary)', fontSize: '13px', flex: 1, minWidth: '180px', outline: 'none' }} />
      </div>

      {/* Table */}
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            <th style={thS}>Name</th><th style={thS}>Accuracy</th><th style={thS}>Streak</th><th style={thS}>Weekly</th><th style={thS}>Trend</th><th style={thS}>Last Active</th><th style={thS}>Action</th>
          </tr></thead>
          <tbody>
            {filtered.map((s, i) => (
              <tr key={i} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'var(--card-hover)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                <td style={{ ...tdS, fontWeight: 600 }}>{s.full_name}</td>
                <td style={tdS}><MiniBar value={s.accuracy} /></td>
                <td style={{ ...tdS, color: s.current_streak > 0 ? '#f5a623' : 'var(--text-muted)' }}>{s.current_streak > 0 ? `🔥 ${s.current_streak}d` : '💤 0d'}</td>
                <td style={{ ...tdS, fontWeight: 600 }}>{s.weekly_score}pts</td>
                <td style={tdS}><TrendBadge trend={s.performance_trend} /></td>
                <td style={{ ...tdS, color: 'var(--text-muted)', fontSize: '13px' }}>{s.last_active}</td>
                <td style={tdS}><button onClick={() => onViewDetail(s.student_id)} style={{ padding: '5px 14px', borderRadius: '8px', background: 'rgba(96,165,250,0.1)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.2)', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>View</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>No students found</div>}
      </div>

      {selectedStudent && <StudentDetailModal detail={studentDetail} onClose={onCloseDetail} subject={subject} />}
    </div>
  )
}
