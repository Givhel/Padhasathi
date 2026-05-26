'use client'
import { useState, useEffect, useCallback } from 'react'
import { api } from '@/utils/api'

function formatTimeAgo(isoStr) {
  if (!isoStr) return ''
  const diff = Date.now() - new Date(isoStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}


function AnswerCard({ answer, onUpvote, onResolve, isDoubtOwner, isResolved }) {
  return (
    <div style={{
      background: answer.is_verified ? 'rgba(0, 212, 170, 0.05)' : 'var(--bg-main)',
      border: `1px solid ${answer.is_verified ? 'rgba(0, 212, 170, 0.2)' : 'var(--card-border)'}`,
      borderRadius: '10px', padding: '14px', marginBottom: '10px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            background: answer.is_verified ? 'var(--success)' : '#c084fc',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '11px', fontWeight: 700, color: '#ffffff', flexShrink: 0,
          }}>
            {(answer.answered_by_name || '?').charAt(0)}
          </div>
          <span style={{ color: 'var(--text-primary)', fontSize: '13px', fontWeight: 600 }}>{answer.answered_by_name}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{answer.time_ago || formatTimeAgo(answer.created_at)}</span>
        </div>
        {answer.is_verified && (
          <span style={{
            background: 'rgba(0, 212, 170, 0.15)', color: 'var(--success)',
            fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '50px',
            display: 'flex', alignItems: 'center', gap: '4px',
          }}>
            ✅ Verified by Teacher
          </span>
        )}
      </div>

      <p style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: 1.7, marginBottom: '12px', whiteSpace: 'pre-wrap' }}>
        {answer.answer_text}
      </p>

      {!answer.is_verified && (
        <div style={{
          background: 'rgba(245, 166, 35, 0.08)', border: '1px solid rgba(245, 166, 35, 0.2)',
          borderRadius: '6px', padding: '6px 12px', marginBottom: '10px',
          fontSize: '11px', color: '#f5a623',
        }}>
          ⚠️ Not yet verified by teacher — use with caution
        </div>
      )}

      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button onClick={() => onUpvote(answer.answer_id)} style={{
          background: answer.upvoted_by_me ? 'rgba(0, 212, 170, 0.1)' : 'transparent',
          border: `1px solid ${answer.upvoted_by_me ? 'var(--success)' : 'var(--card-border)'}`,
          borderRadius: '6px', padding: '5px 12px',
          color: answer.upvoted_by_me ? 'var(--success)' : 'var(--text-muted)',
          fontSize: '13px', fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: '5px',
        }}>
          👍 {answer.upvotes || 0}
        </button>

        {isDoubtOwner && !isResolved && (
          <button onClick={onResolve} style={{
            background: 'transparent', border: '1px solid var(--success)',
            borderRadius: '6px', padding: '5px 12px', color: 'var(--success)',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer',
          }}>
            ✅ This solved my doubt
          </button>
        )}
      </div>
    </div>
  )
}


function DoubtCard({ doubt, onAnswer, onUpvote, onResolve }) {
  const [showAnswerBox, setShowAnswerBox] = useState(false)
  const [answerText, setAnswerText] = useState('')
  const [showAllAnswers, setShowAllAnswers] = useState(false)
  const [posting, setPosting] = useState(false)

  const handlePostAnswer = async () => {
    if (!answerText.trim() || posting) return
    setPosting(true)
    await onAnswer(doubt.doubt_id, answerText.trim())
    setAnswerText('')
    setShowAnswerBox(false)
    setPosting(false)
  }

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: `1px solid ${doubt.is_resolved ? 'rgba(0, 212, 170, 0.3)' : 'var(--card-border)'}`,
      borderLeft: `4px solid ${doubt.is_resolved ? 'var(--success)' : '#e94560'}`,
      borderRadius: '12px', padding: '20px', marginBottom: '16px',
    }}>
      {/* Doubt header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '36px', height: '36px', borderRadius: '50%', background: '#e94560',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '13px', fontWeight: 700, color: '#ffffff', flexShrink: 0,
          }}>
            {(doubt.student_name || '?').charAt(0)}
          </div>
          <div>
            <span style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px' }}>{doubt.student_name}</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '12px', marginLeft: '8px' }}>
              {doubt.time_ago || formatTimeAgo(doubt.created_at)}
            </span>
          </div>
        </div>
        {doubt.is_resolved && (
          <span style={{
            background: 'rgba(0, 212, 170, 0.1)', color: 'var(--success)',
            fontSize: '11px', fontWeight: 700, padding: '3px 10px', borderRadius: '50px',
          }}>
            ✅ Resolved
          </span>
        )}
      </div>

      {/* Doubt text */}
      <p style={{
        color: 'var(--text-primary)', fontSize: '15px', lineHeight: 1.7,
        marginBottom: '16px', fontWeight: 500, whiteSpace: 'pre-wrap',
      }}>
        {doubt.doubt_text}
      </p>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: doubt.answers?.length > 0 ? '16px' : '0' }}>
        <button onClick={() => setShowAnswerBox(!showAnswerBox)} style={{
          background: 'transparent', border: '1px solid var(--card-border)',
          borderRadius: '8px', padding: '7px 14px', color: 'var(--text-secondary)',
          fontSize: '13px', fontWeight: 600, cursor: 'pointer',
        }}>
          ✏️ Answer (+10 pts)
        </button>
        <span style={{ fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
          💬 {doubt.answers?.length || 0} answer{doubt.answers?.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Answer input */}
      {showAnswerBox && (
        <div style={{
          background: 'var(--bg-main)', border: '1px solid var(--card-border)',
          borderRadius: '10px', padding: '14px', marginBottom: '16px',
        }}>
          <textarea value={answerText} onChange={e => setAnswerText(e.target.value)}
            placeholder="Write a clear, helpful answer. Remember — accuracy matters for CEE preparation!"
            style={{
              width: '100%', minHeight: '80px', padding: '10px', background: 'transparent',
              border: 'none', color: 'var(--text-primary)', fontSize: '14px',
              lineHeight: 1.7, resize: 'vertical', outline: 'none', fontFamily: 'inherit',
            }}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
            <button onClick={() => setShowAnswerBox(false)} style={{
              background: 'transparent', border: '1px solid var(--card-border)',
              borderRadius: '6px', padding: '7px 14px', color: 'var(--text-muted)',
              fontSize: '13px', cursor: 'pointer',
            }}>Cancel</button>
            <button onClick={handlePostAnswer} disabled={!answerText.trim() || posting} style={{
              background: answerText.trim() ? 'var(--success)' : 'var(--card-border)',
              border: 'none', borderRadius: '6px', padding: '7px 14px', color: '#ffffff',
              fontSize: '13px', fontWeight: 600, cursor: answerText.trim() ? 'pointer' : 'not-allowed',
            }}>{posting ? 'Posting...' : 'Post Answer →'}</button>
          </div>
        </div>
      )}

      {/* Answers list */}
      {doubt.answers?.length > 0 && (
        <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '14px' }}>
          {(showAllAnswers ? doubt.answers : doubt.answers.slice(0, 2)).map(answer => (
            <AnswerCard
              key={answer.answer_id} answer={answer} onUpvote={onUpvote}
              onResolve={() => onResolve(doubt.doubt_id)}
              isDoubtOwner={doubt.is_mine} isResolved={doubt.is_resolved}
            />
          ))}
          {doubt.answers.length > 2 && !showAllAnswers && (
            <button onClick={() => setShowAllAnswers(true)} style={{
              background: 'transparent', border: 'none', color: '#e94560',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer', padding: '4px 0',
            }}>
              Show {doubt.answers.length - 2} more answer{doubt.answers.length - 2 !== 1 ? 's' : ''} ↓
            </button>
          )}
        </div>
      )}
    </div>
  )
}


export default function DoubtsTab({ uploadId, subject }) {
  const [doubts, setDoubts] = useState([])
  const [newDoubt, setNewDoubt] = useState('')
  const [isPosting, setIsPosting] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadDoubts = useCallback(async () => {
    try {
      const data = await api.getDoubts(uploadId)
      setDoubts(data)
    } catch (e) { console.error('Error loading doubts:', e) }
    setLoading(false)
  }, [uploadId])

  useEffect(() => { loadDoubts() }, [loadDoubts])

  const handlePostDoubt = async () => {
    if (!newDoubt.trim() || isPosting) return
    setIsPosting(true)
    try {
      await api.askDoubt(uploadId, newDoubt.trim())
      setNewDoubt('')
      await loadDoubts()
    } catch (e) { console.error('Error posting doubt:', e) }
    setIsPosting(false)
  }

  const handleAnswer = async (doubtId, answerText) => {
    try {
      await api.answerDoubt(doubtId, answerText)
      await loadDoubts()
    } catch (e) { console.error('Error posting answer:', e) }
  }

  const handleUpvote = async (answerId) => {
    try {
      await api.upvoteAnswer(answerId)
      await loadDoubts()
    } catch (e) { console.error('Error upvoting:', e) }
  }

  const handleResolve = async (doubtId) => {
    try {
      await api.resolveDoubt(doubtId)
      await loadDoubts()
    } catch (e) { console.error('Error resolving:', e) }
  }

  if (loading) return <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading doubts...</div>

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h3 style={{ color: 'var(--text-primary)', fontSize: '17px', fontWeight: 700, marginBottom: '4px' }}>
            💬 Doubts & Discussions
          </h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
            Ask doubts, help classmates, earn points
          </p>
        </div>
        <div style={{
          background: 'rgba(0, 212, 170, 0.1)', border: '1px solid rgba(0, 212, 170, 0.2)',
          borderRadius: '8px', padding: '8px 14px', textAlign: 'center',
        }}>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>Points for answering</div>
          <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--success)' }}>+10 pts</div>
        </div>
      </div>

      {/* Ask a doubt box */}
      <div style={{
        background: 'var(--card-bg)', border: '1px solid var(--card-border)',
        borderRadius: '14px', padding: '20px', marginBottom: '24px',
      }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, marginBottom: '10px' }}>
          🤔 Have a doubt from this lecture?
        </p>
        <textarea value={newDoubt} onChange={e => setNewDoubt(e.target.value)}
          placeholder="Type your doubt clearly... e.g. 'I don't understand why velocity is a vector but speed is not. Can someone explain?'"
          style={{
            width: '100%', minHeight: '90px', padding: '12px 14px',
            background: 'var(--bg-main)', border: '1px solid var(--card-border)',
            borderRadius: '10px', color: 'var(--text-primary)', fontSize: '14px',
            lineHeight: 1.7, resize: 'vertical', marginBottom: '12px',
            fontFamily: 'inherit', outline: 'none',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>+2 points for asking a doubt</span>
          <button onClick={handlePostDoubt} disabled={!newDoubt.trim() || isPosting} style={{
            background: newDoubt.trim() ? 'linear-gradient(135deg, #e94560, #f5a623)' : 'var(--card-border)',
            border: 'none', borderRadius: '8px', padding: '10px 20px', color: '#ffffff',
            fontSize: '14px', fontWeight: 600, cursor: newDoubt.trim() ? 'pointer' : 'not-allowed',
          }}>
            {isPosting ? 'Posting...' : 'Post Doubt →'}
          </button>
        </div>
      </div>

      {/* Doubts list */}
      {doubts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>🤔</div>
          <p style={{ fontSize: '15px', fontWeight: 600, marginBottom: '8px', color: 'var(--text-primary)' }}>
            No doubts yet for this lecture
          </p>
          <p style={{ fontSize: '13px' }}>Be the first to ask — earn 2 points!</p>
        </div>
      ) : (
        doubts.map(doubt => (
          <DoubtCard key={doubt.doubt_id} doubt={doubt}
            onAnswer={handleAnswer} onUpvote={handleUpvote} onResolve={handleResolve}
          />
        ))
      )}
    </div>
  )
}
