'use client'
import { useState } from 'react'

function QuestionBankCard({ question, index, isCorrect, studentAnswer, wasAttempted }) {
  const [showSolution, setShowSolution] = useState(false)
  let borderColor = 'var(--card-border)'
  if (wasAttempted) borderColor = isCorrect ? 'var(--success)' : 'var(--danger)'

  return (
    <div style={{ background: 'var(--card-bg)', border: `1px solid ${borderColor}`, borderLeft: `4px solid ${borderColor}`, borderRadius: '12px', padding: '20px 24px', marginBottom: '16px', transition: 'all 0.2s' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '13px', fontWeight: 700 }}>Q{index + 1}</span>
          <span style={{ background: question.difficulty === 'easy' ? 'rgba(0,212,170,0.15)' : question.difficulty === 'hard' ? 'rgba(233,69,96,0.15)' : 'rgba(245,166,35,0.15)', color: question.difficulty === 'easy' ? 'var(--success)' : question.difficulty === 'hard' ? 'var(--accent)' : 'var(--accent-secondary)', fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '50px', textTransform: 'uppercase' }}>{question.difficulty}</span>
          <span style={{ background: 'var(--primary)', color: 'var(--text-muted)', fontSize: '11px', fontWeight: 600, padding: '3px 10px', borderRadius: '50px', border: '1px solid var(--card-border)' }}>{question.exam_type}</span>
        </div>
        {wasAttempted ? (
          <span style={{ background: isCorrect ? 'rgba(0,212,170,0.1)' : 'rgba(255,71,87,0.1)', color: isCorrect ? 'var(--success)' : 'var(--danger)', fontSize: '12px', fontWeight: 700, padding: '4px 12px', borderRadius: '50px' }}>{isCorrect ? '✅ Correct' : '❌ Incorrect'}</span>
        ) : (
          <span style={{ background: 'var(--primary)', color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600, padding: '4px 12px', borderRadius: '50px', border: '1px solid var(--card-border)' }}>Not attempted</span>
        )}
      </div>

      {/* Question */}
      <p style={{ color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600, lineHeight: 1.7, marginBottom: '16px' }}>{question.question_text}</p>

      {/* Options */}
      <div style={{ marginBottom: '16px' }}>
        {['A', 'B', 'C', 'D'].map(letter => {
          const optText = question[`option_${letter.toLowerCase()}`]
          const isCorrectOpt = letter === question.correct_answer
          const isStudentPick = wasAttempted && letter === studentAnswer
          let bg = 'transparent', border = 'var(--card-border)', color = 'var(--text-secondary)', label = null
          if (isCorrectOpt) { bg = 'rgba(0,212,170,0.08)'; border = 'var(--success)'; color = 'var(--success)'; label = '✓ Correct' }
          if (isStudentPick && !isCorrect) { bg = 'rgba(255,71,87,0.08)'; border = 'var(--danger)'; color = 'var(--danger)'; label = '✗ Your Answer' }
          return (
            <div key={letter} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: bg, border: `1px solid ${border}`, borderRadius: '8px', padding: '9px 14px', marginBottom: '6px' }}>
              <span style={{ color, fontSize: '14px', lineHeight: 1.5 }}><strong>{letter}.</strong> {optText}</span>
              {label && <span style={{ color, fontSize: '11px', fontWeight: 700, flexShrink: 0, marginLeft: '12px' }}>{label}</span>}
            </div>
          )
        })}
      </div>

      {/* Solution toggle */}
      <button onClick={() => setShowSolution(!showSolution)} style={{ background: 'transparent', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '8px 16px', color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
        {showSolution ? '🔼 Hide Solution' : '📋 View NEB Solution'}
      </button>

      {showSolution && (
        <div style={{ marginTop: '16px', background: 'var(--primary)', border: '1px solid var(--card-border)', borderRadius: '10px', padding: '16px 20px', animation: 'slideInUp 0.3s ease' }}>
          <p style={{ color: 'var(--accent)', fontSize: '11px', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '10px' }}>📋 Solution — NEB Format</p>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', color: 'var(--text-primary)', lineHeight: 2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{question.explanation || 'Solution not available.'}</div>
        </div>
      )}
    </div>
  )
}

export default function QuestionBank({ questions, studentProgress, isCompleted }) {
  const progressMap = {}
  if (studentProgress) studentProgress.forEach(p => { progressMap[p.question_id] = p })
  const attempted = studentProgress ? studentProgress.length : 0
  const correct = studentProgress ? studentProgress.filter(p => p.is_correct).length : 0
  const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0

  return (
    <div style={{ width: '100%' }}>
      {/* Header stats */}
      <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '20px 24px', marginBottom: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '4px' }}>Question Bank</p>
          <p style={{ color: 'var(--text-primary)', fontSize: '15px', fontWeight: 600 }}>
            {isCompleted ? `You scored ${correct}/${questions.length} — ${accuracy}% accuracy` : `${questions.length} questions available`}
          </p>
        </div>
        {isCompleted && (
          <div style={{ display: 'flex', gap: '12px' }}>
            <div style={{ background: 'rgba(0,212,170,0.1)', border: '1px solid var(--success)', borderRadius: '8px', padding: '8px 14px', textAlign: 'center' }}>
              <p style={{ color: 'var(--success)', fontWeight: 800, fontSize: '18px' }}>{correct}</p>
              <p style={{ color: 'var(--success)', fontSize: '11px' }}>Correct</p>
            </div>
            <div style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid var(--danger)', borderRadius: '8px', padding: '8px 14px', textAlign: 'center' }}>
              <p style={{ color: 'var(--danger)', fontWeight: 800, fontSize: '18px' }}>{attempted - correct}</p>
              <p style={{ color: 'var(--danger)', fontSize: '11px' }}>Wrong</p>
            </div>
            <div style={{ background: 'var(--primary)', border: '1px solid var(--card-border)', borderRadius: '8px', padding: '8px 14px', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-primary)', fontWeight: 800, fontSize: '18px' }}>{accuracy}%</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '11px' }}>Accuracy</p>
            </div>
          </div>
        )}
      </div>

      {!isCompleted && (
        <div style={{ background: 'rgba(245,166,35,0.08)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: '12px', padding: '16px 20px', marginBottom: '20px', color: 'var(--accent-secondary)', fontSize: '14px', fontWeight: 500 }}>
          ⚡ Complete the practice session first to unlock your performance summary. All questions and solutions are shown below for reference.
        </div>
      )}

      {questions.map((q, i) => {
        const prog = progressMap[q.id]
        return <QuestionBankCard key={q.id} question={q} index={i} isCorrect={prog?.is_correct} studentAnswer={prog?.selected_answer} wasAttempted={!!prog} />
      })}
    </div>
  )
}
