'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { NEB_SYLLABUS } from '@/utils/syllabus'
import ThemeToggle from '@/components/shared/ThemeToggle'
import LeaderMotivationCard from '@/components/leader/LeaderMotivationCard'

const subjectConfig = {
  physics: { icon: '📚', label: 'Physics', color: '#60a5fa', fields: [
    { key: 'formulas_equations', icon: '⚡', label: 'Formulas & Equations Covered Today', placeholder: 'e.g. E = hf, KE = hf - φ, λ = h/mv ...' },
    { key: 'numerical_examples', icon: '🔢', label: 'Numerical Examples Done in Class', placeholder: 'Write the problems teacher solved...' },
    { key: 'key_concepts', icon: '📖', label: 'Key Concepts & Theory', placeholder: 'Definitions, laws, concepts...' },
  ]},
  chemistry: { icon: '🧪', label: 'Chemistry', color: '#c084fc', fields: [
    { key: 'reactions_equations', icon: '🧪', label: 'Reactions & Equations', placeholder: 'Chemical reactions and equations...' },
    { key: 'concepts_mechanisms', icon: '🔬', label: 'Concepts & Mechanisms', placeholder: 'Theory, mechanisms explained...' },
    { key: 'numerical_examples_chem', icon: '🔢', label: 'Numerical Examples (if any)', placeholder: 'Calculations done in class...' },
  ]},
  biology: { icon: '🧬', label: 'Biology', color: '#4ade80', fields: [
    { key: 'concepts_definitions', icon: '🧬', label: 'Key Concepts & Definitions', placeholder: 'Main concepts, processes...' },
    { key: 'diagrams_structures', icon: '🖼️', label: 'Diagrams & Structures', placeholder: 'Diagrams discussed...' },
    { key: 'important_points', icon: '⭐', label: 'Important Points', placeholder: 'Facts, exceptions...' },
  ]},
  mathematics: { icon: '📐', label: 'Mathematics', color: '#f5a623', fields: [
    { key: 'formulas_equations', icon: '📐', label: 'Formulas & Theorems', placeholder: 'Formulas and theorems...' },
    { key: 'numerical_examples', icon: '🔢', label: 'Problems Solved', placeholder: 'Step by step problems...' },
    { key: 'key_concepts', icon: '📖', label: 'Key Concepts & Rules', placeholder: 'Rules, special cases...' },
  ]},
}

export default function LeaderDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [stats, setStats] = useState(null)
  const [tab, setTab] = useState('upload')
  const [subject, setSubject] = useState(null)
  const [chapter, setChapter] = useState(null)
  const [lecture, setLecture] = useState(null)
  const [fields, setFields] = useState({})
  const [processing, setProcessing] = useState(false)
  const [processingStep, setProcessingStep] = useState('')
  const [result, setResult] = useState(null)
  const [history, setHistory] = useState([])

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'leader')) { router.push('/'); return }
    if (isAuthenticated) { api.getLeaderStats().then(setStats).catch(console.error); api.getUploadHistory().then(setHistory).catch(console.error) }
  }, [authLoading, isAuthenticated])

  const availableSubjects = user?.stream === 'bio' ? ['physics', 'chemistry', 'biology'] : ['physics', 'chemistry', 'mathematics']
  const syllabus = subject ? NEB_SYLLABUS[subject]?.[`grade${user?.grade}`] || [] : []

  const handleUpload = async () => {
    if (!subject || !chapter || !lecture) return
    setProcessing(true)
    for (const step of ['✨ Reading your notes...', '📖 Creating concept summary...', '🎯 Generating questions...']) {
      setProcessingStep(step); await new Promise(r => setTimeout(r, 1500))
    }
    try {
      const data = { subject, chapter_name: chapter.name, lecture_number: lecture.lec, lecture_title: lecture.title, ...fields }
      const res = await api.uploadNotes(data)
      setResult(res); api.getLeaderStats().then(setStats); api.getUploadHistory().then(setHistory)
    } catch (e) { alert('Error: ' + e.message) }
    setProcessing(false)
  }

  const resetForm = () => { setSubject(null); setChapter(null); setLecture(null); setFields({}); setResult(null) }
  const logout = () => { localStorage.removeItem('padhasathi_token'); localStorage.removeItem('padhasathi_user'); router.push('/') }

  if (authLoading) return <div style={{ minHeight: '100vh', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>

  const cardS = { padding: '20px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px' }

  return (
    <div style={{ width: '100vw', minHeight: '100vh', background: 'var(--primary)' }}>
      <header style={{ padding: '16px 28px', background: 'var(--card-bg)', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '20px', background: 'linear-gradient(135deg,#e94560,#f5a623)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>पढसाथी</h2>
          <span style={{ padding: '4px 12px', borderRadius: '999px', background: 'rgba(0,212,170,0.1)', color: '#00d4aa', fontSize: '11px', fontWeight: 700 }}>CLASS LEADER</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{user?.full_name}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          {stats && <span style={{ padding: '6px 14px', borderRadius: '999px', background: stats.uploaded_today ? 'rgba(0,212,170,0.1)' : 'rgba(255,71,87,0.1)', color: stats.uploaded_today ? '#00d4aa' : '#ff4757', fontSize: '12px', fontWeight: 600 }}>{stats.uploaded_today ? '✅ Uploaded' : '⚠️ Not Yet'}</span>}
          <button onClick={logout} style={{ padding: '8px 16px', borderRadius: '10px', background: 'rgba(255,71,87,0.08)', color: '#ff4757', border: '1px solid rgba(255,71,87,0.15)', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>Logout</button>
        </div>
      </header>

      <main style={{ width: '100%', padding: '32px 40px', boxSizing: 'border-box' }}>
        <LeaderMotivationCard leaderName={user?.full_name} />

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '14px', marginBottom: '24px' }}>
          {[
            { icon: '📤', label: 'Uploads', value: stats?.total_uploads || 0, color: '#60a5fa' },
            { icon: '🔥', label: 'Streak', value: `${stats?.streak_days || 0}d`, color: '#f5a623' },
            { icon: '⭐', label: 'Score', value: stats?.leader_score || 0, color: '#00d4aa' },
            { icon: '📝', label: 'Questions', value: stats?.total_questions_generated || 0, color: '#c084fc' },
          ].map((s, i) => (
            <div key={i} style={cardS}>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>{s.icon} {s.label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px' }}>
          {[{ id: 'upload', label: '📤 Upload Notes' }, { id: 'history', label: '📋 History' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: '10px 20px', borderRadius: '10px', background: tab === t.id ? 'rgba(0,212,170,0.1)' : 'var(--card-bg)', color: tab === t.id ? '#00d4aa' : 'var(--text-muted)', border: `1px solid ${tab === t.id ? 'rgba(0,212,170,0.2)' : 'var(--card-border)'}`, cursor: 'pointer', fontWeight: 600, fontSize: '14px' }}>{t.label}</button>
          ))}
        </div>

        {/* Processing overlay */}
        {processing && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, flexDirection: 'column', gap: '20px' }}>
            <div style={{ width: '50px', height: '50px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: '#00d4aa', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            <p style={{ fontSize: '18px', fontWeight: 600, color: '#fff' }}>{processingStep}</p>
          </div>
        )}

        {/* Upload Tab */}
        {tab === 'upload' && !result && (
          <div>
            {!subject && (
              <div style={cardS}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>Select Today's Subject</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>Which subject did your class cover today?</p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px' }}>
                  {availableSubjects.map(s => {
                    const cfg = subjectConfig[s]
                    return (
                      <button key={s} onClick={() => setSubject(s)} style={{ padding: '24px 16px', borderRadius: '14px', background: `${cfg.color}08`, border: `1px solid ${cfg.color}20`, cursor: 'pointer', textAlign: 'center', transition: 'all 0.2s' }}
                        onMouseOver={e => { e.currentTarget.style.borderColor = `${cfg.color}50`; e.currentTarget.style.transform = 'translateY(-4px)' }}
                        onMouseOut={e => { e.currentTarget.style.borderColor = `${cfg.color}20`; e.currentTarget.style.transform = 'translateY(0)' }}>
                        <div style={{ fontSize: '36px', marginBottom: '8px' }}>{cfg.icon}</div>
                        <div style={{ fontWeight: 700, color: cfg.color }}>{cfg.label}</div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            {subject && (
              <div style={{ ...cardS, borderColor: `${subjectConfig[subject].color}15` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '24px' }}>{subjectConfig[subject].icon}</span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: subjectConfig[subject].color }}>{subjectConfig[subject].label}</h3>
                  </div>
                  <button onClick={resetForm} style={{ padding: '6px 14px', borderRadius: '8px', background: 'var(--card-bg)', color: 'var(--text-muted)', border: '1px solid var(--card-border)', cursor: 'pointer', fontSize: '13px' }}>← Change</button>
                </div>
                <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '13px' }}>Chapter</label>
                <select value={chapter?.id || ''} onChange={e => { setChapter(syllabus.find(c => c.id === parseInt(e.target.value))); setLecture(null) }}
                  style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)', fontSize: '14px', marginBottom: '14px', outline: 'none' }}>
                  <option value="">Select chapter...</option>
                  {syllabus.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                {chapter && (
                  <>
                    <label style={{ display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '13px' }}>Lecture</label>
                    <select value={lecture?.lec || ''} onChange={e => setLecture(chapter.lectures.find(l => l.lec === parseInt(e.target.value)))}
                      style={{ width: '100%', padding: '12px', borderRadius: '10px', background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)', fontSize: '14px', marginBottom: '20px', outline: 'none' }}>
                      <option value="">Select lecture...</option>
                      {chapter.lectures.map(l => <option key={l.lec} value={l.lec}>Lec {l.lec}: {l.title}</option>)}
                    </select>
                  </>
                )}
                {lecture && subjectConfig[subject].fields.map(f => (
                  <div key={f.key} style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600, fontSize: '14px', color: subjectConfig[subject].color }}>{f.icon} {f.label}</label>
                    <textarea value={fields[f.key] || ''} onChange={e => setFields({ ...fields, [f.key]: e.target.value })} placeholder={f.placeholder} rows={5}
                      style={{ width: '100%', padding: '14px', borderRadius: '12px', background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.7, outline: 'none', resize: 'vertical', fontFamily: 'var(--font-body)' }} />
                  </div>
                ))}
                {lecture && (
                  <button onClick={handleUpload} disabled={!Object.values(fields).some(v => v?.trim())}
                    style={{ width: '100%', padding: '16px', borderRadius: '12px', background: `linear-gradient(135deg, ${subjectConfig[subject].color}, ${subjectConfig[subject].color}bb)`, color: '#fff', fontSize: '16px', fontWeight: 700, border: 'none', cursor: 'pointer', marginTop: '8px', opacity: Object.values(fields).some(v => v?.trim()) ? 1 : 0.5 }}>
                    ⚡ Generate Questions
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Success */}
        {result && (
          <div style={{ ...cardS, textAlign: 'center', padding: '40px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🎉</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Done!</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>{result.questions_generated_count} questions generated</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
              <button onClick={resetForm} style={{ padding: '12px 24px', borderRadius: '10px', background: 'rgba(0,212,170,0.1)', color: '#00d4aa', border: '1px solid rgba(0,212,170,0.2)', cursor: 'pointer', fontWeight: 600 }}>Upload Another</button>
              <button onClick={() => { setTab('history'); setResult(null) }} style={{ padding: '12px 24px', borderRadius: '10px', background: 'var(--card-bg)', color: 'var(--text-secondary)', border: '1px solid var(--card-border)', cursor: 'pointer', fontWeight: 600 }}>View History</button>
            </div>
          </div>
        )}

        {/* History */}
        {tab === 'history' && (
          <div style={{ ...cardS, padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr 80px', padding: '12px 20px', background: 'var(--card-bg-alt)', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              <span>Date</span><span>Subject</span><span>Chapter</span><span>Qs</span>
            </div>
            {history.map(h => (
              <div key={h.id} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 1fr 80px', padding: '14px 20px', borderTop: '1px solid var(--card-border)', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{h.upload_date}</span>
                <span style={{ color: subjectConfig[h.subject]?.color, fontWeight: 600 }}>{subjectConfig[h.subject]?.icon} {h.subject}</span>
                <span style={{ color: 'var(--text-secondary)' }}>{h.chapter_name}</span>
                <span style={{ color: 'var(--text-primary)' }}>{h.questions_count}</span>
              </div>
            ))}
            {history.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No uploads yet</div>}
          </div>
        )}
      </main>
    </div>
  )
}
