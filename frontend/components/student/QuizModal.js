'use client'
import { useState, useEffect, useCallback } from 'react'
import { api } from '@/utils/api'

export default function QuizModal({ subject, onClose }) {
  const [questions, setQuestions] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [timeLeft, setTimeLeft] = useState(600) // 10 minutes
  const [phase, setPhase] = useState('loading') // loading, quiz, results
  const [results, setResults] = useState(null)
  const [selectedOption, setSelectedOption] = useState(null)

  const subjectConfig = {
    physics: { color: '#60a5fa', label: 'Physics' },
    chemistry: { color: '#c084fc', label: 'Chemistry' },
    biology: { color: '#4ade80', label: 'Biology' },
    mathematics: { color: '#f5a623', label: 'Mathematics' },
  }
  const config = subjectConfig[subject] || subjectConfig.physics

  useEffect(() => {
    loadQuiz()
  }, [subject])

  useEffect(() => {
    if (phase !== 'quiz') return
    if (timeLeft <= 0) {
      handleSubmitQuiz()
      return
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearInterval(timer)
  }, [phase, timeLeft])

  const loadQuiz = async () => {
    try {
      const data = await api.getQuiz(subject)
      setQuestions(data)
      setPhase('quiz')
    } catch (err) {
      console.error('Quiz load error:', err)
      alert(err.message)
      onClose()
    }
  }

  const handleSelectAnswer = (key) => {
    setSelectedOption(key)
  }

  const handleNextQuestion = () => {
    if (selectedOption) {
      setAnswers((prev) => ({
        ...prev,
        [questions[currentIndex].id]: selectedOption,
      }))
    }
    setSelectedOption(null)
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setSelectedOption(null)
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleSubmitQuiz = async () => {
    // Save current answer
    const finalAnswers = { ...answers }
    if (selectedOption) {
      finalAnswers[questions[currentIndex].id] = selectedOption
    }

    const formattedAnswers = Object.entries(finalAnswers).map(([qid, ans]) => ({
      question_id: parseInt(qid),
      selected_answer: ans,
    }))

    try {
      setPhase('loading')
      const data = await api.submitQuiz(formattedAnswers)
      setResults(data)
      setPhase('results')
    } catch (err) {
      console.error('Quiz submit error:', err)
      setPhase('quiz')
    }
  }

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const answeredCount = Object.keys(answers).length + (selectedOption ? 1 : 0)

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(0,0,0,0.8)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
      animation: 'fadeIn 0.3s ease',
    }}>
      <div style={{
        width: '100%',
        maxWidth: '680px',
        maxHeight: '90vh',
        overflowY: 'auto',
        background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 'var(--radius-xl)',
        padding: '32px',
        position: 'relative',
        animation: 'scaleIn 0.3s ease',
      }}>
        {/* Close button */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '16px',
            right: '16px',
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
            color: 'var(--text-muted)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            border: 'none',
            cursor: 'pointer',
          }}
        >
          ✕
        </button>

        {/* Loading */}
        {phase === 'loading' && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div className="loading-dots" style={{ justifyContent: 'center', marginBottom: '20px' }}>
              <span /><span /><span />
            </div>
            <p style={{ color: 'var(--text-secondary)' }}>
              {results ? 'Calculating your score...' : 'Loading quiz questions...'}
            </p>
          </div>
        )}

        {/* Quiz phase */}
        {phase === 'quiz' && questions.length > 0 && (
          <>
            {/* Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px',
            }}>
              <div>
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '20px',
                  fontWeight: 700,
                  marginBottom: '4px',
                }}>
                  {config.label} Quiz
                </h2>
                <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                  {answeredCount}/{questions.length} answered
                </span>
              </div>
              <div style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-full)',
                background: timeLeft <= 60 ? 'rgba(255,71,87,0.15)' : 'rgba(255,255,255,0.05)',
                color: timeLeft <= 60 ? '#ff4757' : 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: '16px',
                border: `1px solid ${timeLeft <= 60 ? 'rgba(255,71,87,0.3)' : 'rgba(255,255,255,0.08)'}`,
              }}>
                ⏱ {formatTime(timeLeft)}
              </div>
            </div>

            {/* Progress bar */}
            <div style={{
              width: '100%',
              height: '6px',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '3px',
              marginBottom: '28px',
              overflow: 'hidden',
            }}>
              <div style={{
                height: '100%',
                width: `${((currentIndex + 1) / questions.length) * 100}%`,
                background: config.color,
                borderRadius: '3px',
                transition: 'width 0.3s ease',
              }} />
            </div>

            {/* Question */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{
                display: 'flex',
                gap: '8px',
                marginBottom: '16px',
              }}>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  background: `${config.color}15`,
                  color: config.color,
                  fontSize: '12px',
                  fontWeight: 700,
                  fontFamily: 'var(--font-mono)',
                }}>
                  Q{currentIndex + 1}/{questions.length}
                </span>
                <span className={`badge badge-${questions[currentIndex].difficulty}`}>
                  {questions[currentIndex].difficulty}
                </span>
              </div>

              <h3 style={{
                fontSize: '17px',
                fontWeight: 500,
                lineHeight: 1.7,
                color: 'var(--text-primary)',
                marginBottom: '20px',
              }}>
                {questions[currentIndex].question_text}
              </h3>

              {/* Options */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {[
                  { key: 'A', text: questions[currentIndex].option_a },
                  { key: 'B', text: questions[currentIndex].option_b },
                  { key: 'C', text: questions[currentIndex].option_c },
                  { key: 'D', text: questions[currentIndex].option_d },
                ].map(({ key, text }) => {
                  const isSelected = (selectedOption || answers[questions[currentIndex].id]) === key
                  return (
                    <button
                      key={key}
                      onClick={() => handleSelectAnswer(key)}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '12px',
                        padding: '14px 18px',
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${isSelected ? config.color : 'rgba(255,255,255,0.08)'}`,
                        background: isSelected ? `${config.color}10` : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer',
                        width: '100%',
                        textAlign: 'left',
                        fontSize: '14px',
                        color: 'var(--text-primary)',
                        fontFamily: 'var(--font-body)',
                        transition: 'all 0.2s',
                        lineHeight: 1.5,
                      }}
                    >
                      <span style={{
                        width: '26px',
                        height: '26px',
                        minWidth: '26px',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        background: isSelected ? `${config.color}25` : 'rgba(255,255,255,0.05)',
                        color: isSelected ? config.color : 'var(--text-muted)',
                      }}>
                        {key}
                      </span>
                      {text}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Navigation */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: '12px',
            }}>
              <button
                onClick={handlePrevQuestion}
                disabled={currentIndex === 0}
                style={{
                  padding: '12px 24px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(255,255,255,0.05)',
                  color: currentIndex === 0 ? 'var(--text-muted)' : 'var(--text-primary)',
                  fontSize: '14px',
                  fontWeight: 600,
                  border: '1px solid rgba(255,255,255,0.08)',
                  cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                  opacity: currentIndex === 0 ? 0.4 : 1,
                }}
              >
                ← Previous
              </button>

              {currentIndex < questions.length - 1 ? (
                <button
                  onClick={handleNextQuestion}
                  style={{
                    padding: '12px 24px',
                    borderRadius: 'var(--radius-md)',
                    background: `${config.color}15`,
                    color: config.color,
                    fontSize: '14px',
                    fontWeight: 600,
                    border: `1px solid ${config.color}30`,
                    cursor: 'pointer',
                  }}
                >
                  Next →
                </button>
              ) : (
                <button
                  onClick={handleSubmitQuiz}
                  style={{
                    padding: '12px 28px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--gradient-accent)',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                    boxShadow: '0 4px 15px rgba(233,69,96,0.3)',
                  }}
                >
                  Submit Quiz 🚀
                </button>
              )}
            </div>
          </>
        )}

        {/* Results phase */}
        {phase === 'results' && results && (
          <div style={{ textAlign: 'center', animation: 'scaleIn 0.4s ease' }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>
              {results.percentage >= 80 ? '🎉' : results.percentage >= 50 ? '👍' : '📚'}
            </div>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: '28px',
              fontWeight: 800,
              marginBottom: '8px',
            }}>
              {results.percentage >= 80 ? 'Excellent!' : results.percentage >= 50 ? 'Good Try!' : 'Keep Practicing!'}
            </h2>

            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '48px',
              fontWeight: 800,
              color: results.percentage >= 80 ? '#00d4aa' : results.percentage >= 50 ? '#f5a623' : '#ff4757',
              marginBottom: '8px',
            }}>
              {results.score}/{results.total}
            </div>

            <div style={{
              color: 'var(--text-muted)',
              marginBottom: '8px',
              fontSize: '15px',
            }}>
              {results.percentage}% accuracy
            </div>

            {results.points_earned > 0 && (
              <div style={{
                display: 'inline-flex',
                padding: '8px 20px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(245,166,35,0.1)',
                color: '#f5a623',
                fontSize: '14px',
                fontWeight: 700,
                marginBottom: '32px',
                border: '1px solid rgba(245,166,35,0.2)',
              }}>
                +{results.points_earned} points earned
              </div>
            )}

            {/* Answer breakdown */}
            <div style={{
              maxHeight: '300px',
              overflowY: 'auto',
              marginBottom: '24px',
            }}>
              {results.correct_answers?.map((ans, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '12px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: ans.is_correct ? 'rgba(0,212,170,0.05)' : 'rgba(255,71,87,0.05)',
                    border: `1px solid ${ans.is_correct ? 'rgba(0,212,170,0.15)' : 'rgba(255,71,87,0.15)'}`,
                    marginBottom: '8px',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: '18px' }}>{ans.is_correct ? '✅' : '❌'}</span>
                  <div style={{ flex: 1, fontSize: '13px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Q{i + 1}: </span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Your: {ans.selected_answer}
                    </span>
                    {!ans.is_correct && (
                      <span style={{ color: '#00d4aa', marginLeft: '8px' }}>
                        Correct: {ans.correct_answer}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={onClose}
              className="btn btn-primary btn-lg btn-full"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
