'use client'
import { useState, useEffect } from 'react'
import { api } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    loadLeaderboard()
  }, [])

  const loadLeaderboard = async () => {
    try {
      const data = await api.getLeaderboard()
      setLeaderboard(data)
    } catch (err) {
      console.error('Leaderboard error:', err)
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <div className="spinner" style={{ margin: '0 auto' }} />
      </div>
    )
  }

  const top3 = leaderboard.slice(0, 3)
  const rest = leaderboard.slice(3)
  const myEntry = leaderboard.find((e) => e.student_id === user?.id)
  const podiumOrder = top3.length >= 3 ? [top3[1], top3[0], top3[2]] : top3

  const podiumColors = ['#C0C0C0', '#FFD700', '#CD7F32']
  const podiumLabels = ['2nd', '1st', '3rd']
  const podiumHeights = [100, 140, 80]

  return (
    <div>
      {/* My rank banner */}
      {myEntry && (
        <div style={{
          padding: '16px 24px',
          background: 'linear-gradient(135deg, rgba(233,69,96,0.1), rgba(245,166,35,0.1))',
          border: '1px solid rgba(233,69,96,0.2)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '32px',
        }}>
          <div>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Your Rank</span>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '28px',
              fontWeight: 800,
              color: 'var(--accent)',
            }}>
              #{myEntry.rank}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
              out of {leaderboard.length} students
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '20px', fontWeight: 700, color: '#f5a623' }}>
              {myEntry.score} pts
            </div>
          </div>
        </div>
      )}

      {/* Podium */}
      {top3.length >= 3 && (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'flex-end',
          gap: '12px',
          marginBottom: '40px',
          padding: '20px 0',
        }}>
          {podiumOrder.map((entry, i) => {
            if (!entry) return null
            return (
              <div
                key={entry.student_id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  animation: `slideInUp 0.5s ease forwards`,
                  animationDelay: `${i * 0.15}s`,
                  animationFillMode: 'both',
                }}
              >
                {/* Avatar */}
                <div style={{
                  width: i === 1 ? '64px' : '52px',
                  height: i === 1 ? '64px' : '52px',
                  borderRadius: '50%',
                  background: `linear-gradient(135deg, ${podiumColors[i]}, ${podiumColors[i]}88)`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: i === 1 ? '24px' : '18px',
                  marginBottom: '8px',
                  boxShadow: `0 4px 20px ${podiumColors[i]}40`,
                  fontFamily: 'var(--font-display)',
                  color: '#1a1a2e',
                }}>
                  {entry.student_name?.charAt(0)}
                </div>
                <div style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  marginBottom: '4px',
                  maxWidth: '90px',
                  textAlign: 'center',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}>
                  {entry.student_name}
                </div>
                <div style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '14px',
                  fontWeight: 700,
                  color: podiumColors[i],
                  marginBottom: '8px',
                }}>
                  {entry.score} pts
                </div>
                {/* Podium block */}
                <div style={{
                  width: '90px',
                  height: `${podiumHeights[i]}px`,
                  background: `linear-gradient(180deg, ${podiumColors[i]}30, ${podiumColors[i]}10)`,
                  borderRadius: '12px 12px 0 0',
                  border: `1px solid ${podiumColors[i]}30`,
                  borderBottom: 'none',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '20px',
                  color: podiumColors[i],
                }}>
                  {podiumLabels[i]}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Table */}
      <div style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: 'var(--radius-lg)',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '50px 1fr 80px 80px 80px',
          padding: '12px 20px',
          background: 'rgba(255,255,255,0.03)',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
          fontSize: '12px',
          fontWeight: 600,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          <span>#</span>
          <span>Student</span>
          <span style={{ textAlign: 'right' }}>Score</span>
          <span style={{ textAlign: 'right' }}>Streak</span>
          <span style={{ textAlign: 'right' }}>Accuracy</span>
        </div>

        {/* Rows */}
        {leaderboard.map((entry) => {
          const isMe = entry.student_id === user?.id
          return (
            <div
              key={entry.student_id}
              style={{
                display: 'grid',
                gridTemplateColumns: '50px 1fr 80px 80px 80px',
                padding: '14px 20px',
                borderBottom: '1px solid rgba(255,255,255,0.03)',
                background: isMe ? 'rgba(233,69,96,0.05)' : 'transparent',
                borderLeft: isMe ? '3px solid var(--accent)' : '3px solid transparent',
                alignItems: 'center',
                transition: 'background 0.2s',
              }}
            >
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: '14px',
                color: entry.rank <= 3 ? ['#FFD700', '#C0C0C0', '#CD7F32'][entry.rank - 1] : 'var(--text-muted)',
              }}>
                {entry.rank <= 3 ? ['🥇', '🥈', '🥉'][entry.rank - 1] : entry.rank}
              </span>
              <span style={{
                fontWeight: isMe ? 700 : 500,
                fontSize: '14px',
                color: isMe ? 'var(--accent)' : 'var(--text-primary)',
              }}>
                {entry.student_name} {isMe && '(You)'}
              </span>
              <span style={{
                textAlign: 'right',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                fontSize: '14px',
                color: '#f5a623',
              }}>
                {entry.score}
              </span>
              <span style={{
                textAlign: 'right',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                color: 'var(--text-secondary)',
              }}>
                🔥{entry.streak}
              </span>
              <span style={{
                textAlign: 'right',
                fontFamily: 'var(--font-mono)',
                fontSize: '13px',
                color: entry.accuracy >= 80 ? '#00d4aa' : entry.accuracy >= 50 ? '#f5a623' : '#ff4757',
              }}>
                {entry.accuracy}%
              </span>
            </div>
          )
        })}

        {leaderboard.length === 0 && (
          <div style={{
            padding: '40px',
            textAlign: 'center',
            color: 'var(--text-muted)',
          }}>
            No leaderboard data yet. Start practicing!
          </div>
        )}
      </div>
    </div>
  )
}
