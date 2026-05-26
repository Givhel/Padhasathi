'use client'
import { useState } from 'react'

export default function TeacherLectures({ lectures, sections, selectedSection, onSelectSection, subject }) {
  const [chapterFilter, setChapterFilter] = useState('all')
  const chapters = [...new Set(lectures.map(l => l.chapter_name))]

  let filtered = [...lectures]
  if (chapterFilter !== 'all') filtered = filtered.filter(l => l.chapter_name === chapterFilter)

  const cardS = { background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '24px', marginBottom: '16px' }

  return (
    <div style={{ animation: 'slideInUp 0.4s ease' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>📊 Lecture Analysis</h2>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', gap: '6px' }}>
          {sections.map(s => (
            <button key={s.section_id} onClick={() => onSelectSection(s.section_id)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--card-border)', background: selectedSection === s.section_id ? 'var(--accent)' : 'var(--card-bg)', color: selectedSection === s.section_id ? '#fff' : 'var(--text-secondary)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>{s.section_name}</button>
          ))}
        </div>
        <select value={chapterFilter} onChange={e => setChapterFilter(e.target.value)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--card-border)', background: 'var(--card-bg)', color: 'var(--text-primary)', fontSize: '13px', cursor: 'pointer' }}>
          <option value="all">All Chapters</option>
          {chapters.map(ch => <option key={ch} value={ch}>{ch}</option>)}
        </select>
      </div>

      {filtered.length === 0 && (
        <div style={{ ...cardS, textAlign: 'center', padding: '60px' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
          <p style={{ color: 'var(--text-muted)' }}>No lectures found. Select a section or upload content.</p>
        </div>
      )}

      {filtered.map((l, i) => {
        const compRate = l.completion_rate || 0
        const avgAcc = l.section_avg_accuracy || 0
        return (
          <div key={i} style={cardS}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
              <div>
                <h3 style={{ color: 'var(--text-primary)', fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)' }}>{l.chapter_name} — Lecture {l.lecture_number}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '4px' }}>{l.lecture_title}</p>
              </div>
              <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>{l.upload_date}</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '16px' }}>
              {[
                { l: 'Completion', v: `${compRate}%`, c: compRate >= 70 ? 'var(--success)' : compRate >= 50 ? 'var(--accent-secondary)' : 'var(--danger)' },
                { l: 'Section Avg', v: `${avgAcc}%`, c: avgAcc >= 70 ? 'var(--success)' : avgAcc >= 50 ? 'var(--accent-secondary)' : 'var(--danger)' },
                { l: 'Questions', v: l.questions_count || 0, c: '#60a5fa' },
                { l: 'Completed', v: `${l.completed_count || 0}/${l.total_students || 0}`, c: '#c084fc' },
              ].map((st, j) => (
                <div key={j} style={{ textAlign: 'center', padding: '10px', background: 'var(--primary)', borderRadius: '10px' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{st.l}</div>
                  <div style={{ fontSize: '18px', fontWeight: 700, color: st.c, fontFamily: 'var(--font-display)' }}>{st.v}</div>
                </div>
              ))}
            </div>

            {/* Completion bar */}
            <div style={{ marginBottom: '6px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Completion Rate</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{compRate}%</span>
              </div>
              <div style={{ background: 'var(--primary)', borderRadius: '50px', height: '8px', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${compRate}%`, background: compRate >= 70 ? 'var(--success)' : compRate >= 50 ? 'var(--accent-secondary)' : 'var(--danger)', borderRadius: '50px', transition: 'width 1s ease' }} />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
