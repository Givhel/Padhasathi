'use client'

function SolutionCard({ question, answer, index }) {
  const isCorrect = answer.is_correct

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: `1px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`,
      borderLeft: `4px solid ${isCorrect ? 'var(--success)' : 'var(--danger)'}`,
      borderRadius: '12px',
      padding: '24px',
      marginBottom: '20px'
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 600 }}>Question {index + 1}</span>
        <span style={{
          background: isCorrect ? 'rgba(0,212,170,0.15)' : 'rgba(255,71,87,0.15)',
          color: isCorrect ? 'var(--success)' : 'var(--danger)',
          padding: '4px 12px', borderRadius: '50px', fontSize: '13px', fontWeight: 700
        }}>
          {isCorrect ? '✅ Correct' : '❌ Incorrect'}
        </span>
      </div>

      {/* Question Text */}
      <p style={{ color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600, lineHeight: 1.6, marginBottom: '16px' }}>
        {question.question_text}
      </p>

      {/* All 4 Options */}
      <div style={{ marginBottom: '20px' }}>
        {['A', 'B', 'C', 'D'].map(letter => {
          const optionText = question[`option_${letter.toLowerCase()}`]
          const isCorrectOption = letter === answer.correct_answer
          const isStudentAnswer = letter === answer.selected_answer

          let bgColor = 'transparent'
          let borderColor = 'var(--card-border)'
          let textColor = 'var(--text-secondary)'
          let label = null

          if (isCorrectOption) {
            bgColor = 'rgba(0,212,170,0.1)'
            borderColor = 'var(--success)'
            textColor = 'var(--success)'
            label = '✓ Correct Answer'
          }
          if (isStudentAnswer && !isCorrect) {
            bgColor = 'rgba(255,71,87,0.1)'
            borderColor = 'var(--danger)'
            textColor = 'var(--danger)'
            label = '✗ Your Answer'
          }

          return (
            <div key={letter} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              background: bgColor, border: `1px solid ${borderColor}`,
              borderRadius: '8px', padding: '10px 14px', marginBottom: '8px'
            }}>
              <span style={{ color: textColor, fontSize: '14px' }}>
                <strong>{letter}.</strong> {optionText}
              </span>
              {label && <span style={{ color: textColor, fontSize: '12px', fontWeight: 700, flexShrink: 0, marginLeft: '12px' }}>{label}</span>}
            </div>
          )
        })}
      </div>

      {/* Divider */}
      <div style={{ borderTop: '1px solid var(--card-border)', marginBottom: '16px' }} />

      {/* NEB Format Solution */}
      <div>
        <p style={{ color: 'var(--accent)', fontSize: '12px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '12px' }}>
          📋 Solution — NEB Format
        </p>
        <div style={{
          background: 'var(--primary)', border: '1px solid var(--card-border)',
          borderRadius: '8px', padding: '16px 20px',
          fontFamily: 'var(--font-mono)', fontSize: '14px',
          color: 'var(--text-primary)', lineHeight: 1.9,
          whiteSpace: 'pre-wrap', wordBreak: 'break-word'
        }}>
          {question.explanation || 'Solution not available.'}
        </div>
      </div>
    </div>
  )
}

export default function ResultsView({ lecture, answers, questions, onRetry, onBack, streak }) {
  const score = answers.filter(a => a.is_correct).length
  const total = answers.length
  const pct = total > 0 ? Math.round((score / total) * 100) : 0

  const getPerf = (acc) => {
    if (acc === 100) return { msg: 'Perfect score! Absolutely outstanding! 🏆', c: 'var(--success)' }
    if (acc >= 80) return { msg: 'Excellent work! You are well prepared. 🔥', c: 'var(--success)' }
    if (acc >= 60) return { msg: 'Good effort! Review the solutions below carefully. 💪', c: 'var(--accent-secondary)' }
    if (acc >= 40) return { msg: 'Keep practicing! Focus on the solutions below. 📚', c: 'var(--warning)' }
    return { msg: 'Do not give up! Go through every solution carefully and retry. 🌱', c: 'var(--danger)' }
  }
  const perf = getPerf(pct)

  return (
    <div style={{ width: '100%', animation: 'slideInUp 0.4s ease' }}>
      {/* Score Card */}
      <div style={{
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: '16px', padding: '32px', marginBottom: '32px', textAlign: 'center'
      }}>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '20px', fontWeight: 700, fontFamily: 'var(--font-display)', marginBottom: '8px' }}>
          🎯 {lecture.chapter_name} — Lecture {lecture.lecture_number} Results
        </h2>

        <div style={{ fontSize: '48px', fontWeight: 800, fontFamily: 'var(--font-display)', color: pct >= 60 ? 'var(--success)' : 'var(--danger)', margin: '16px 0' }}>
          {score}/{total}
        </div>

        {/* Accuracy Bar */}
        <div style={{ background: 'var(--primary)', borderRadius: '50px', height: '12px', width: '100%', maxWidth: '400px', margin: '0 auto 16px', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${pct}%`, borderRadius: '50px', transition: 'width 1s ease',
            background: pct >= 60 ? 'linear-gradient(90deg, var(--success), #00b894)' : 'linear-gradient(90deg, var(--danger), #ff6b81)'
          }} />
        </div>

        <p style={{ color: 'var(--text-secondary)', marginBottom: '8px' }}>{pct}% Accuracy</p>
        <p style={{ color: perf.c, fontWeight: 600, fontSize: '15px' }}>{perf.msg}</p>

        {/* Stats row */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px', flexWrap: 'wrap' }}>
          {streak > 0 && <span style={{ fontSize: '14px', color: 'var(--accent-secondary)', fontWeight: 600 }}>🔥 Streak: {streak} days</span>}
          <span style={{ fontSize: '14px', color: 'var(--text-muted)' }}>⭐ {score * 10} points earned</span>
        </div>
      </div>

      {/* Solutions Header */}
      <h3 style={{
        color: 'var(--text-primary)', fontSize: '18px', fontWeight: 700, fontFamily: 'var(--font-display)',
        marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid var(--card-border)'
      }}>
        📋 Complete Solutions — NEB Format
      </h3>

      {/* All Solution Cards */}
      {answers.map((a, i) => {
        const q = questions.find(q => q.id === a.question_id) || {}
        return <SolutionCard key={i} question={q} answer={a} index={i} />
      })}

      {/* Bottom Buttons */}
      <div style={{ display: 'flex', gap: '16px', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid var(--card-border)', flexWrap: 'wrap' }}>
        <button onClick={onBack} style={{
          flex: 1, minWidth: '180px', padding: '14px', background: 'transparent',
          border: '1px solid var(--card-border)', borderRadius: '12px',
          color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600, cursor: 'pointer'
        }}>
          📚 Back to {lecture.subject ? lecture.subject.charAt(0).toUpperCase() + lecture.subject.slice(1) : 'Subject'}
        </button>
        {answers.some(a => !a.is_correct) && (
          <button onClick={onRetry} style={{
            flex: 1, minWidth: '180px', padding: '14px',
            background: 'linear-gradient(135deg, var(--accent), var(--accent-secondary))',
            border: 'none', borderRadius: '12px', color: '#ffffff',
            fontSize: '15px', fontWeight: 600, cursor: 'pointer'
          }}>
            🔄 Retry Wrong Answers
          </button>
        )}
      </div>
    </div>
  )
}
