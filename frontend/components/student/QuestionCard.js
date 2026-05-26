'use client'
import { useState } from 'react'
import { api } from '@/utils/api'

export default function QuestionCard({ question, onCompleted }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [result, setResult] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCompleted, setIsCompleted] = useState(question.is_completed)
  const [isFading, setIsFading] = useState(false)

  const subjectColors = {
    physics: '#60a5fa',
    chemistry: '#c084fc',
    biology: '#4ade80',
    mathematics: '#f5a623',
  }

  const difficultyConfig = {
    easy: { color: '#00d4aa', label: 'Easy', bg: 'rgba(0,212,170,0.1)' },
    medium: { color: '#f5a623', label: 'Medium', bg: 'rgba(245,166,35,0.1)' },
    hard: { color: '#ff4757', label: 'Hard', bg: 'rgba(255,71,87,0.1)' },
  }

  const subjectColor = subjectColors[question.subject] || '#60a5fa'
  const difficulty = difficultyConfig[question.difficulty] || difficultyConfig.medium

  const handleSubmit = async () => {
    if (!selectedAnswer || isSubmitting) return
    setIsSubmitting(true)

    try {
      const res = await api.submitAnswer(question.id, selectedAnswer)
      setResult(res)
    } catch (err) {
      console.error('Submit error:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleMarkComplete = () => {
    setIsFading(true)
    setTimeout(() => {
      setIsCompleted(true)
      onCompleted?.(question.id)
    }, 500)
  }

  if (isCompleted && !result) {
    return null
  }

  const options = [
    { key: 'A', text: question.option_a },
    { key: 'B', text: question.option_b },
    { key: 'C', text: question.option_c },
    { key: 'D', text: question.option_d },
  ]

  const getOptionStyle = (key) => {
    const base = {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '14px',
      padding: '14px 18px',
      borderRadius: 'var(--radius-md)',
      border: '1px solid rgba(255,255,255,0.08)',
      background: 'rgba(255,255,255,0.02)',
      cursor: result ? 'default' : 'pointer',
      transition: 'all 0.2s ease',
      width: '100%',
      textAlign: 'left',
      fontSize: '14px',
      color: 'var(--text-primary)',
      fontFamily: 'var(--font-body)',
      lineHeight: 1.5,
    }

    if (result) {
      if (key === result.correct_answer) {
        return {
          ...base,
          border: '1px solid #00d4aa',
          background: 'rgba(0, 212, 170, 0.1)',
          cursor: 'default',
        }
      }
      if (key === selectedAnswer && !result.is_correct) {
        return {
          ...base,
          border: '1px solid #ff4757',
          background: 'rgba(255, 71, 87, 0.1)',
          cursor: 'default',
        }
      }
      return { ...base, opacity: 0.4, cursor: 'default' }
    }

    if (key === selectedAnswer) {
      return {
        ...base,
        border: `1px solid ${subjectColor}`,
        background: `${subjectColor}10`,
      }
    }

    return base
  }

  return (
    <div
      style={{
        background: 'linear-gradient(145deg, rgba(15, 52, 96, 0.6) 0%, rgba(22, 36, 71, 0.8) 100%)',
        border: `1px solid ${result ? (result.is_correct ? 'rgba(0,212,170,0.3)' : 'rgba(255,71,87,0.3)') : 'rgba(233,69,96,0.12)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        transition: 'all 0.3s ease',
        animation: isFading ? 'completeFade 0.5s ease forwards' : result ? (result.is_correct ? 'correctPulse 0.6s ease' : 'wrongShake 0.5s ease') : 'slideInUp 0.4s ease forwards',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top accent line */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '2px',
        background: result ? (result.is_correct ? 'var(--gradient-success)' : 'linear-gradient(90deg, #ff4757, #ff6b81)') : `linear-gradient(90deg, transparent, ${subjectColor}40, transparent)`,
      }} />

      {/* Badges row */}
      <div style={{
        display: 'flex',
        gap: '8px',
        marginBottom: '16px',
        flexWrap: 'wrap',
        alignItems: 'center',
      }}>
        <span style={{
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          background: `${subjectColor}12`,
          color: subjectColor,
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          border: `1px solid ${subjectColor}25`,
        }}>
          {question.subject}
        </span>
        <span style={{
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          background: difficulty.bg,
          color: difficulty.color,
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
          border: `1px solid ${difficulty.color}25`,
        }}>
          {difficulty.label}
        </span>
        <span style={{
          padding: '4px 10px',
          borderRadius: 'var(--radius-full)',
          background: 'rgba(233,69,96,0.1)',
          color: 'var(--accent)',
          fontSize: '11px',
          fontWeight: 700,
          textTransform: 'uppercase',
        }}>
          {question.exam_type}
        </span>
        {question.chapter_name && (
          <span style={{
            marginLeft: 'auto',
            color: 'var(--text-muted)',
            fontSize: '12px',
          }}>
            {question.chapter_name}
          </span>
        )}
      </div>

      {/* Question text */}
      <h3 style={{
        fontSize: '16px',
        fontWeight: 500,
        lineHeight: 1.7,
        marginBottom: '20px',
        color: 'var(--text-primary)',
      }}>
        {question.question_text}
      </h3>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        {options.map(({ key, text }) => (
          <button
            key={key}
            onClick={() => !result && setSelectedAnswer(key)}
            style={getOptionStyle(key)}
            onMouseOver={(e) => {
              if (!result && key !== selectedAnswer) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'
              }
            }}
            onMouseOut={(e) => {
              if (!result && key !== selectedAnswer) {
                e.currentTarget.style.background = 'rgba(255,255,255,0.02)'
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'
              }
            }}
          >
            <span style={{
              width: '28px',
              height: '28px',
              minWidth: '28px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              fontWeight: 700,
              fontFamily: 'var(--font-mono)',
              background: key === selectedAnswer && !result ? `${subjectColor}20` : 'rgba(255,255,255,0.05)',
              color: key === selectedAnswer && !result ? subjectColor : 'var(--text-muted)',
              border: `1px solid ${key === selectedAnswer && !result ? `${subjectColor}40` : 'rgba(255,255,255,0.08)'}`,
            }}>
              {result && key === result.correct_answer ? '✓' : result && key === selectedAnswer && !result.is_correct ? '✗' : key}
            </span>
            <span>{text}</span>
          </button>
        ))}
      </div>

      {/* Submit / Result */}
      {!result ? (
        <button
          onClick={handleSubmit}
          disabled={!selectedAnswer || isSubmitting}
          style={{
            width: '100%',
            padding: '14px',
            borderRadius: 'var(--radius-md)',
            background: selectedAnswer ? 'var(--gradient-accent)' : 'rgba(255,255,255,0.05)',
            color: selectedAnswer ? 'white' : 'var(--text-muted)',
            fontSize: '15px',
            fontWeight: 700,
            fontFamily: 'var(--font-display)',
            border: 'none',
            cursor: selectedAnswer ? 'pointer' : 'not-allowed',
            opacity: isSubmitting ? 0.7 : 1,
            transition: 'all 0.3s ease',
            boxShadow: selectedAnswer ? '0 4px 15px rgba(233,69,96,0.3)' : 'none',
          }}
        >
          {isSubmitting ? 'Submitting...' : selectedAnswer ? 'Submit Answer' : 'Select an option'}
        </button>
      ) : (
        <div style={{ animation: 'slideInUp 0.3s ease' }}>
          {/* Result banner */}
          <div style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            background: result.is_correct ? 'rgba(0,212,170,0.1)' : 'rgba(255,71,87,0.1)',
            border: `1px solid ${result.is_correct ? 'rgba(0,212,170,0.2)' : 'rgba(255,71,87,0.2)'}`,
            marginBottom: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}>
            <span style={{ fontSize: '24px' }}>{result.is_correct ? '✅' : '❌'}</span>
            <div>
              <div style={{
                fontWeight: 700,
                color: result.is_correct ? '#00d4aa' : '#ff4757',
                fontSize: '15px',
              }}>
                {result.is_correct ? 'Correct!' : 'Incorrect'}
                {result.points_earned > 0 && (
                  <span style={{
                    marginLeft: '8px',
                    color: '#f5a623',
                    fontSize: '13px',
                  }}>
                    +{result.points_earned} pts
                  </span>
                )}
              </div>
              {result.streak_updated && (
                <div style={{ fontSize: '12px', color: '#f5a623', marginTop: '2px' }}>
                  🔥 Streak: {result.current_streak} days
                </div>
              )}
            </div>
          </div>

          {/* Explanation */}
          <div style={{
            padding: '16px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: 'var(--radius-md)',
            marginBottom: '16px',
          }}>
            <div style={{
              fontSize: '12px',
              fontWeight: 600,
              color: 'var(--text-muted)',
              textTransform: 'uppercase',
              marginBottom: '8px',
              letterSpacing: '0.5px',
            }}>
              💡 Explanation
            </div>
            <p style={{
              fontSize: '14px',
              lineHeight: 1.7,
              color: 'var(--text-secondary)',
            }}>
              {result.explanation}
            </p>
          </div>

          <button
            onClick={handleMarkComplete}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(255,255,255,0.05)',
              color: 'var(--text-secondary)',
              fontSize: '14px',
              fontWeight: 600,
              border: '1px solid rgba(255,255,255,0.08)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
            }}
          >
            Mark as Complete ✓
          </button>
        </div>
      )}
    </div>
  )
}
