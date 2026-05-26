'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import ThemeToggle from '@/components/shared/ThemeToggle'
import MotivationCard from '@/components/student/MotivationCard'
import ConceptSummaryCard from '@/components/student/ConceptSummaryCard'
import LectureList from '@/components/student/LectureList'
import ResultsView from '@/components/student/ResultsView'
import DoubtsTab from '@/components/student/DoubtsTab'
import DoubtLeaderboard from '@/components/student/DoubtLeaderboard'
import QuestionBank from '@/components/student/QuestionBank'

export default function StudentDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [view, setView] = useState('feed')
  const [dash, setDash] = useState(null)
  const [feed, setFeed] = useState([])
  const [loading, setLoading] = useState(true)
  // Lecture detail state
  const [selectedLecture, setSelectedLecture] = useState(null)
  const [practiceStarted, setPracticeStarted] = useState(false)
  const [currentQ, setCurrentQ] = useState(0)
  const [userAnswers, setUserAnswers] = useState({})
  const [submittedAnswers, setSubmittedAnswers] = useState([])
  const [showResults, setShowResults] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [leaderboard, setLeaderboard] = useState([])
  const [streak, setStreak] = useState(0)
  const [lectureTab, setLectureTab] = useState('summary')
  const [doubtNotifs, setDoubtNotifs] = useState(0)

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'student')) { router.push('/'); return }
    if (isAuthenticated) loadData()
  }, [authLoading, isAuthenticated])

  const loadData = async () => {
    setLoading(true)
    try {
      const [d, f] = await Promise.all([api.getDashboard(), api.getFeed()])
      setDash(d); setFeed(f); setStreak(d.streak || 0)
      try { const n = await api.getDoubtNotifications(); setDoubtNotifs(n.unresolved_count || 0) } catch {}
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleSelectLecture = (item) => {
    setSelectedLecture(item); setPracticeStarted(false); setCurrentQ(0)
    setUserAnswers({}); setSubmittedAnswers([]); setShowResults(false); setAnalyzing(false); setLectureTab('summary')
  }

  const handleSelectAnswer = (qId, answer) => { setUserAnswers({ ...userAnswers, [qId]: answer }) }

  const handleSubmitAnswer = async (qId) => {
    const answer = userAnswers[qId]
    if (!answer) return
    const res = await api.submitAnswer(qId, answer)
    setSubmittedAnswers(prev => [...prev, { question_id: qId, selected_answer: answer, is_correct: res.is_correct, correct_answer: res.correct_answer }])
    setStreak(res.current_streak || streak)
    // Auto-advance
    if (currentQ < selectedLecture.questions.length - 1) {
      setTimeout(() => setCurrentQ(currentQ + 1), 600)
    }
  }

  const handleMarkComplete = async () => {
    setAnalyzing(true)
    await new Promise(r => setTimeout(r, 2500))
    setAnalyzing(false); setShowResults(true)
    loadData() // refresh stats
  }

  const handleBackToSubject = () => { setSelectedLecture(null); setShowResults(false) }

  const logout = () => { localStorage.removeItem('padhasathi_token'); localStorage.removeItem('padhasathi_user'); router.push('/') }

  if (authLoading || loading) return <div style={{ minHeight: '100vh', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>

  const navItems = [
    { id: 'feed', icon: '🏠', label: "Today's Feed" },
    { id: 'physics', icon: '📚', label: 'Physics' },
    { id: 'chemistry', icon: '🧪', label: 'Chemistry' },
    { id: user?.stream === 'bio' ? 'biology' : 'mathematics', icon: user?.stream === 'bio' ? '🧬' : '📐', label: user?.stream === 'bio' ? 'Biology' : 'Mathematics' },
    { id: 'leaderboard', icon: '🏆', label: 'Leaderboard' },
    { id: 'doubt-community', icon: '💬', label: 'Doubt Community', badge: doubtNotifs > 0 },
  ]

  const allAnswered = selectedLecture && submittedAnswers.length === selectedLecture.questions.length
  const cardS = { background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '100px' }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--primary)' }}>
      {/* Sidebar */}
      <aside style={{ width: '240px', minWidth: '240px', height: '100vh', overflowY: 'auto', background: 'var(--bg-sidebar)', borderRight: '1px solid var(--card-border)', padding: '20px 14px', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, background: 'linear-gradient(135deg, #e94560, #f5a623)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>पढसाथी</h2>
          <div style={{ marginTop: '8px', fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{user?.full_name}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user?.section_name}</div>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => { setView(item.id); setSelectedLecture(null); setShowResults(false); if (item.id === 'leaderboard') api.getLeaderboard().then(setLeaderboard) }}
              style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '10px', fontSize: '13px', fontWeight: view === item.id ? 600 : 400, background: view === item.id ? 'var(--sidebar-active-bg)' : 'transparent', color: view === item.id ? '#e94560' : 'var(--text-secondary)', border: view === item.id ? '1px solid var(--sidebar-active-border)' : '1px solid transparent', cursor: 'pointer', textAlign: 'left', width: '100%', position: 'relative' }}>
              <span>{item.icon}</span>{item.label}
              {item.badge && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff4757', position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)' }} />}
            </button>
          ))}
        </nav>
        <div style={{ padding: '14px', background: 'rgba(245,166,35,0.06)', border: '1px solid rgba(245,166,35,0.15)', borderRadius: '12px', textAlign: 'center', marginBottom: '10px' }}>
          <div style={{ fontSize: '24px' }}>🔥</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800, color: '#f5a623' }}>{streak}</div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Day Streak</div>
        </div>
        <button onClick={logout} style={{ padding: '10px', borderRadius: '10px', background: 'rgba(255,71,87,0.08)', color: '#ff4757', border: '1px solid rgba(255,71,87,0.15)', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>Logout</button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, height: '100vh', overflowY: 'auto', padding: '32px', background: 'var(--primary)', minWidth: 0 }}>
        {/* Header with theme toggle */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}><ThemeToggle /></div>

        {/* Motivation */}
        <MotivationCard studentName={user?.full_name} />

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
          {[
            { label: "Today's Topics", value: dash?.today_uploads || 0, color: '#60a5fa' },
            { label: 'Completed', value: `${dash?.completed_today || 0}/${dash?.today_questions_count || 0}`, color: '#00d4aa' },
            { label: 'Streak', value: `🔥 ${streak}`, color: '#f5a623' },
            { label: 'Rank', value: `#${dash?.rank || '—'}`, color: '#c084fc' },
          ].map((s, i) => (
            <div key={i} style={cardS}>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{s.label}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Analyzing overlay */}
        {analyzing && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(12px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, flexDirection: 'column', gap: '20px' }}>
            <div style={{ fontSize: '48px' }}>📊</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, color: '#fff' }}>Analyzing your performance...</h3>
            <div style={{ width: '200px', height: '6px', background: 'rgba(255,255,255,0.1)', borderRadius: '999px', overflow: 'hidden' }}>
              <div style={{ height: '100%', background: 'var(--gradient-accent)', borderRadius: '999px', animation: 'shimmer 1.5s infinite', width: '60%' }} />
            </div>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>Evaluating answers...</p>
          </div>
        )}

        {/* CONTENT AREA */}

        {/* Feed view */}
        {view === 'feed' && !selectedLecture && (
          <LectureList feed={feed} subject="" onSelectLecture={handleSelectLecture}
            // Override: show all subjects for feed
          />
        )}
        {/* Actually for feed, show all lectures */}
        {view === 'feed' && !selectedLecture && feed.length > 0 && null}

        {/* Subject views */}
        {['physics', 'chemistry', 'biology', 'mathematics'].includes(view) && !selectedLecture && !showResults && (
          <LectureList feed={feed} subject={view} onSelectLecture={handleSelectLecture} />
        )}

        {/* Feed - show all lectures */}
        {view === 'feed' && !selectedLecture && (
          <div>
            {feed.length === 0 && (
              <div style={{ ...cardS, textAlign: 'center', padding: '60px 24px', minHeight: 'auto' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, color: 'var(--text-primary)' }}>No content yet</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your class leader hasn't uploaded notes yet.</p>
              </div>
            )}
            {feed.length > 0 && feed.map(item => {
              const status = item.all_completed ? { label: '✅ Done', bg: 'rgba(0,212,170,0.1)', color: '#00d4aa' } : { label: `📚 ${item.questions.filter(q=>q.is_completed).length}/${item.questions_count}`, bg: 'var(--card-hover)', color: 'var(--text-muted)' }
              const subColors = { physics: '#60a5fa', chemistry: '#c084fc', biology: '#4ade80', mathematics: '#f5a623' }
              return (
                <div key={item.upload_id} onClick={() => handleSelectLecture(item)} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.2s', marginBottom: '12px' }}
                  onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-glow)' }}
                  onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{ padding: '2px 8px', borderRadius: '999px', background: `${subColors[item.subject]}15`, color: subColors[item.subject], fontSize: '11px', fontWeight: 700, textTransform: 'uppercase' }}>{item.subject}</span>
                      <span style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{item.chapter_name} — Lec {item.lecture_number}</span>
                    </div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{item.lecture_title} • {item.questions_count} questions</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ padding: '4px 10px', borderRadius: '999px', background: status.bg, color: status.color, fontSize: '11px', fontWeight: 600 }}>{status.label}</span>
                    <span style={{ color: 'var(--text-muted)' }}>→</span>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Lecture Detail View */}
        {selectedLecture && !showResults && (
          <div>
            <button onClick={handleBackToSubject} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', background: 'none', fontSize: '14px', marginBottom: '16px', padding: '4px 0', cursor: 'pointer' }}>← Back</button>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', borderBottom: '1px solid var(--card-border)' }}>
              <button onClick={() => setLectureTab('summary')} style={{ padding: '10px 20px', background: 'transparent', border: 'none', borderBottom: lectureTab === 'summary' ? '2px solid var(--accent)' : '2px solid transparent', color: lectureTab === 'summary' ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 600, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s' }}>📖 Concept Summary</button>
              <button onClick={() => setLectureTab('questionbank')} style={{ padding: '10px 20px', background: 'transparent', border: 'none', borderBottom: lectureTab === 'questionbank' ? '2px solid var(--accent)' : '2px solid transparent', color: lectureTab === 'questionbank' ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 600, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px' }}>
                📚 Question Bank
                <span style={{ background: 'var(--accent)', color: '#fff', fontSize: '11px', fontWeight: 700, padding: '2px 7px', borderRadius: '50px' }}>{selectedLecture.questions?.length || 0}</span>
              </button>
              <button onClick={() => setLectureTab('doubts')} style={{ padding: '10px 20px', background: 'transparent', border: 'none', borderBottom: lectureTab === 'doubts' ? '2px solid var(--accent)' : '2px solid transparent', color: lectureTab === 'doubts' ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 600, fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: '6px', position: 'relative' }}>
                💬 Doubts
                {doubtNotifs > 0 && <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#ff4757', display: 'inline-block' }} />}
              </button>
            </div>

            {/* Tab: Concept Summary */}
            {lectureTab === 'summary' && (
              <ConceptSummaryCard data={selectedLecture.concept_summary} subject={selectedLecture.subject} chapterName={selectedLecture.chapter_name} lectureNumber={selectedLecture.lecture_number} lectureTitle={selectedLecture.lecture_title}
                onStartPractice={() => setPracticeStarted(true)} questionsCount={selectedLecture.questions_count} allCompleted={selectedLecture.all_completed} />
            )}

            {/* Tab: Question Bank */}
            {lectureTab === 'questionbank' && (
              <QuestionBank questions={selectedLecture.questions || []} studentProgress={selectedLecture.student_progress || submittedAnswers} isCompleted={selectedLecture.all_completed || submittedAnswers.length === (selectedLecture.questions?.length || 0)} />
            )}

            {/* Tab: Doubts */}
            {lectureTab === 'doubts' && (
              <DoubtsTab uploadId={selectedLecture.upload_id} subject={selectedLecture.subject} />
            )}

            {/* Practice Mode */}
            {practiceStarted && !allAnswered && (
              <div style={{ marginTop: '24px' }}>
                {/* Progress bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                  <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 600 }}>Question {currentQ + 1} of {selectedLecture.questions.length}</span>
                  <div style={{ flex: 1, height: '6px', background: 'var(--card-hover)', borderRadius: '999px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${((submittedAnswers.length) / selectedLecture.questions.length) * 100}%`, background: 'var(--gradient-accent)', borderRadius: '999px', transition: 'width 0.3s' }} />
                  </div>
                </div>

                {/* Current question */}
                {(() => {
                  const q = selectedLecture.questions[currentQ]
                  if (!q) return null
                  const submitted = submittedAnswers.find(a => a.question_id === q.id)
                  const selected = userAnswers[q.id]
                  return (
                    <div style={{ background: 'var(--card-bg)', border: `1px solid ${submitted ? (submitted.is_correct ? 'var(--success)' : 'var(--danger)') : 'var(--card-border)'}`, borderRadius: '16px', padding: '24px', animation: 'slideInUp 0.3s ease' }}>
                      <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                        <span style={{ padding: '2px 8px', borderRadius: '999px', background: q.difficulty === 'easy' ? 'rgba(0,212,170,0.1)' : q.difficulty === 'hard' ? 'rgba(255,71,87,0.1)' : 'rgba(245,166,35,0.1)', color: q.difficulty === 'easy' ? '#00d4aa' : q.difficulty === 'hard' ? '#ff4757' : '#f5a623', fontSize: '11px', fontWeight: 600 }}>{q.difficulty}</span>
                        <span style={{ padding: '2px 8px', borderRadius: '999px', background: 'var(--card-hover)', color: 'var(--text-muted)', fontSize: '11px', fontWeight: 600 }}>{q.exam_type}</span>
                      </div>
                      <p style={{ fontSize: '15px', fontWeight: 600, lineHeight: 1.6, marginBottom: '16px', color: 'var(--text-primary)' }}>{q.question_text}</p>
                      {['A', 'B', 'C', 'D'].map(opt => {
                        const optKey = `option_${opt.toLowerCase()}`
                        const isSelected = selected === opt
                        const isSubmitted = !!submitted
                        let bg = 'var(--input-bg)', border = 'var(--input-border)', textColor = 'var(--text-primary)'
                        if (isSubmitted) {
                          if (opt === submitted.correct_answer) { bg = 'rgba(0,212,170,0.1)'; border = 'var(--success)'; textColor = 'var(--success)' }
                          else if (opt === submitted.selected_answer && !submitted.is_correct) { bg = 'rgba(255,71,87,0.1)'; border = 'var(--danger)'; textColor = 'var(--danger)' }
                        } else if (isSelected) { bg = 'rgba(233,69,96,0.1)'; border = 'var(--accent)' }
                        return (
                          <button key={opt} disabled={isSubmitted} onClick={() => handleSelectAnswer(q.id, opt)}
                            style={{ display: 'block', width: '100%', textAlign: 'left', padding: '12px 16px', marginBottom: '8px', borderRadius: '10px', background: bg, border: `1px solid ${border}`, color: textColor, fontSize: '14px', cursor: isSubmitted ? 'default' : 'pointer', transition: 'all 0.2s' }}>
                            <span style={{ fontWeight: 700, marginRight: '10px' }}>{opt}.</span>{q[optKey]}
                          </button>
                        )
                      })}
                      {!submitted && (
                        <button onClick={() => handleSubmitAnswer(q.id)} disabled={!selected}
                          style={{ width: '100%', padding: '14px', borderRadius: '12px', background: selected ? 'var(--gradient-accent)' : 'var(--card-hover)', color: selected ? '#fff' : 'var(--text-muted)', fontWeight: 700, fontSize: '14px', border: 'none', cursor: selected ? 'pointer' : 'default', marginTop: '8px', opacity: selected ? 1 : 0.5 }}>Submit Answer</button>
                      )}
                      {submitted && (
                        <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '24px' }}>{submitted.is_correct ? '✅' : '❌'}</div>
                      )}
                    </div>
                  )
                })()}

                {/* Navigation dots */}
                <div style={{ display: 'flex', justifyContent: 'center', gap: '6px', marginTop: '16px' }}>
                  {selectedLecture.questions.map((q, i) => {
                    const done = submittedAnswers.find(a => a.question_id === q.id)
                    return <button key={i} onClick={() => setCurrentQ(i)} style={{ width: '10px', height: '10px', borderRadius: '50%', border: 'none', cursor: 'pointer', background: i === currentQ ? 'var(--accent)' : done ? (done.is_correct ? 'var(--success)' : 'var(--danger)') : 'var(--card-border)' }} />
                  })}
                </div>
              </div>
            )}

            {/* All answered → Mark Complete */}
            {practiceStarted && allAnswered && !showResults && !analyzing && (
              <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '40px', textAlign: 'center', marginTop: '24px', animation: 'slideInUp 0.4s ease' }}>
                <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎉</div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>You've answered all {selectedLecture.questions.length} questions!</h3>
                <button onClick={handleMarkComplete} style={{ padding: '16px 32px', borderRadius: '12px', background: 'var(--gradient-accent)', color: '#fff', fontSize: '16px', fontWeight: 700, border: 'none', cursor: 'pointer', marginTop: '16px', boxShadow: 'var(--shadow-glow)' }}>✓ Mark as Complete & See Results</button>
              </div>
            )}
          </div>
        )}

        {/* Results */}
        {showResults && selectedLecture && (
          <ResultsView lecture={selectedLecture} answers={submittedAnswers} questions={selectedLecture.questions} streak={streak}
            onRetry={() => { setShowResults(false); setPracticeStarted(true); setCurrentQ(submittedAnswers.findIndex(a => !a.is_correct) >= 0 ? submittedAnswers.findIndex(a => !a.is_correct) : 0) }}
            onBack={handleBackToSubject} />
        )}

        {/* Leaderboard */}
        {view === 'leaderboard' && !selectedLecture && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)' }}>🏆 Section Leaderboard</h2>
            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', overflow: 'hidden' }}>
              {leaderboard.map((l, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '50px 1fr 80px 80px', padding: '14px 20px', borderTop: i > 0 ? '1px solid var(--card-border)' : 'none', alignItems: 'center', background: l.student_id === user?.id ? 'var(--sidebar-active-bg)' : 'transparent' }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '18px', color: i === 0 ? '#f5a623' : i === 1 ? '#c0c0c0' : i === 2 ? '#cd7f32' : 'var(--text-muted)' }}>#{l.rank}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{l.student_name}</span>
                  <span style={{ color: '#f5a623', fontWeight: 600, fontSize: '14px' }}>🔥 {l.streak}</span>
                  <span style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: '13px' }}>{l.score} pts</span>
                </div>
              ))}
              {leaderboard.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No data yet</div>}
            </div>
          </div>
        )}

        {/* Doubt Community */}
        {view === 'doubt-community' && !selectedLecture && (
          <DoubtLeaderboard />
        )}
      </main>
    </div>
  )
}
