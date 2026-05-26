'use client'
import { useState, useEffect, useCallback } from 'react'
import { api } from '@/utils/api'

export default function TeacherDoubts({ sections, subject }) {
  const [selectedSection, setSelectedSection] = useState(null)
  const [filter, setFilter] = useState('unresolved')
  const [doubts, setDoubts] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(false)
  const [verifying, setVerifying] = useState(null)

  useEffect(() => {
    api.getTeacherDoubtStats().then(setStats).catch(() => {})
    if (sections?.length > 0 && !selectedSection) {
      setSelectedSection(sections[0].section_id)
    }
  }, [sections])

  const loadDoubts = useCallback(async () => {
    if (!selectedSection) return
    setLoading(true)
    try {
      const resolved = filter === 'all' ? undefined : filter === 'resolved'
      const data = await api.getTeacherDoubts(selectedSection, subject, resolved)
      setDoubts(data)
    } catch (e) { console.error('Error loading teacher doubts:', e) }
    setLoading(false)
  }, [selectedSection, filter, subject])

  useEffect(() => { loadDoubts() }, [loadDoubts])

  const handleVerify = async (answerId) => {
    setVerifying(answerId)
    try {
      await api.verifyAnswer(answerId)
      await loadDoubts()
      api.getTeacherDoubtStats().then(setStats).catch(() => {})
    } catch (e) { console.error('Error verifying:', e) }
    setVerifying(null)
  }

  const subColors = { physics: '#60a5fa', chemistry: '#c084fc', biology: '#4ade80', mathematics: '#f5a623' }
  const accentColor = subColors[subject] || '#60a5fa'

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '20px' }}>
        💬 Student Doubts
      </h2>

      {/* Stats cards */}
      {stats && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' }}>
          {[
            { label: 'Total Doubts', value: stats.total_doubts, color: '#e94560' },
            { label: 'Resolved', value: stats.resolved_doubts, color: '#00d4aa' },
            { label: 'Unresolved', value: stats.unresolved_doubts, color: '#f5a623' },
            { label: 'Top Solvers', value: stats.top_solvers?.length || 0, color: '#c084fc' },
          ].map(s => (
            <div key={s.label} style={{
              background: 'var(--card-bg)', border: '1px solid var(--card-border)',
              borderRadius: '14px', padding: '18px',
            }}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{s.label}</div>
              <div style={{ fontSize: '24px', fontWeight: 700, color: s.color, fontFamily: 'var(--font-display)' }}>{s.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Most doubted topics */}
      {stats?.most_doubted_topics?.length > 0 && (
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: '14px', padding: '18px', marginBottom: '24px',
        }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px' }}>
            Most Doubted Topics
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {stats.most_doubted_topics.map(t => (
              <span key={t.topic} style={{
                background: `${accentColor}12`, border: `1px solid ${accentColor}30`,
                borderRadius: '8px', padding: '6px 14px', fontSize: '13px',
                color: accentColor, fontWeight: 600,
              }}>
                {t.topic} ({t.count})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Section + filter bar */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Section selector */}
        <select value={selectedSection || ''} onChange={e => setSelectedSection(parseInt(e.target.value))} style={{
          padding: '8px 14px', borderRadius: '8px', background: 'var(--card-bg)',
          border: '1px solid var(--card-border)', color: 'var(--text-primary)',
          fontSize: '13px', fontWeight: 600, cursor: 'pointer', outline: 'none',
        }}>
          {sections?.map(s => (
            <option key={s.section_id} value={s.section_id}>{s.section_name}</option>
          ))}
        </select>

        {/* Filter buttons */}
        {['unresolved', 'resolved', 'all'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '8px 14px', borderRadius: '8px',
            border: '1px solid var(--card-border)',
            background: filter === f ? accentColor : 'transparent',
            color: filter === f ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            textTransform: 'capitalize',
          }}>
            {f === 'unresolved' ? '🔴 Unresolved' : f === 'resolved' ? '✅ Resolved' : '📋 All'}
          </button>
        ))}
      </div>

      {/* Doubts list */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading doubts...</div>
      ) : doubts.length === 0 ? (
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: '14px', padding: '40px', textAlign: 'center',
        }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>✨</div>
          <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {filter === 'unresolved' ? 'No unresolved doubts!' : 'No doubts found'}
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
            {filter === 'unresolved' ? 'Great — all student doubts have been addressed.' : 'No doubts have been posted in this section yet.'}
          </p>
        </div>
      ) : (
        doubts.map(doubt => (
          <div key={doubt.doubt_id} style={{
            background: 'var(--card-bg)',
            border: `1px solid ${doubt.is_resolved ? 'rgba(0, 212, 170, 0.3)' : 'var(--card-border)'}`,
            borderLeft: `4px solid ${doubt.is_resolved ? '#00d4aa' : '#e94560'}`,
            borderRadius: '12px', padding: '20px', marginBottom: '16px',
          }}>
            {/* Doubt header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
              <div>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px' }}>{doubt.student_name}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '12px', marginLeft: '8px' }}>{doubt.time_ago}</span>
                <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: `${accentColor}15`, color: accentColor, fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>
                    {doubt.subject}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{doubt.chapter_name} — Lec {doubt.lecture_number}</span>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {doubt.is_resolved && (
                  <span style={{ background: 'rgba(0, 212, 170, 0.1)', color: '#00d4aa', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '50px' }}>
                    ✅ Resolved
                  </span>
                )}
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>💬 {doubt.answers_count}</span>
              </div>
            </div>

            {/* Doubt text */}
            <p style={{ color: 'var(--text-primary)', fontSize: '15px', lineHeight: 1.7, marginBottom: '16px', fontWeight: 500, whiteSpace: 'pre-wrap' }}>
              {doubt.doubt_text}
            </p>

            {/* Answers */}
            {doubt.answers?.length > 0 && (
              <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '14px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, marginBottom: '10px' }}>
                  {doubt.answers.length} Answer{doubt.answers.length !== 1 ? 's' : ''}
                </p>
                {doubt.answers.map(answer => (
                  <div key={answer.answer_id} style={{
                    background: answer.is_verified ? 'rgba(0, 212, 170, 0.05)' : 'var(--bg-main)',
                    border: `1px solid ${answer.is_verified ? 'rgba(0, 212, 170, 0.2)' : 'var(--card-border)'}`,
                    borderRadius: '10px', padding: '14px', marginBottom: '10px',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div style={{
                          width: '28px', height: '28px', borderRadius: '50%',
                          background: answer.is_verified ? '#00d4aa' : '#c084fc',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: '11px', fontWeight: 700, color: '#ffffff',
                        }}>
                          {(answer.answered_by_name || '?').charAt(0)}
                        </div>
                        <span style={{ color: 'var(--text-primary)', fontSize: '13px', fontWeight: 600 }}>{answer.answered_by_name}</span>
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{answer.time_ago}</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>👍 {answer.upvotes || 0}</span>
                      </div>

                      {answer.is_verified ? (
                        <span style={{ background: 'rgba(0, 212, 170, 0.15)', color: '#00d4aa', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '50px' }}>
                          ✅ Verified
                        </span>
                      ) : (
                        <button onClick={() => handleVerify(answer.answer_id)} disabled={verifying === answer.answer_id} style={{
                          background: accentColor, border: 'none', borderRadius: '6px',
                          padding: '6px 14px', color: '#ffffff', fontSize: '12px',
                          fontWeight: 600, cursor: 'pointer', opacity: verifying === answer.answer_id ? 0.5 : 1,
                        }}>
                          {verifying === answer.answer_id ? 'Verifying...' : '✓ Verify Answer'}
                        </button>
                      )}
                    </div>
                    <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>
                      {answer.answer_text}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))
      )}

      {/* Top Solvers section */}
      {stats?.top_solvers?.length > 0 && (
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: '14px', padding: '18px', marginTop: '24px',
        }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '14px' }}>
            🏆 Top Doubt Solvers
          </p>
          {stats.top_solvers.map((solver, i) => (
            <div key={solver.student_name} style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '10px 0', borderTop: i > 0 ? '1px solid var(--card-border)' : 'none',
            }}>
              <span style={{ fontSize: '16px', minWidth: '24px', textAlign: 'center' }}>
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{solver.student_name}</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{solver.section}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#f5a623' }}>{solver.points} pts</div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{solver.doubts_answered} answered • {solver.doubts_verified} verified</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
