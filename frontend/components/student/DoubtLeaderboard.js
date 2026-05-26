'use client'
import { useState, useEffect, useCallback } from 'react'
import { api } from '@/utils/api'

export default function DoubtLeaderboard() {
  const [period, setPeriod] = useState('monthly')
  const [leaderboard, setLeaderboard] = useState([])
  const [myStats, setMyStats] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [lb, stats] = await Promise.all([
        api.getDoubtLeaderboard(period),
        api.getMyDoubtStats(),
      ])
      setLeaderboard(lb)
      setMyStats(stats)
    } catch (e) { console.error('Error loading doubt leaderboard:', e) }
    setLoading(false)
  }, [period])

  useEffect(() => { loadData() }, [loadData])

  if (loading) return <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>Loading...</div>

  return (
    <div style={{ width: '100%' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(233,69,96,0.08), rgba(245,166,35,0.08))',
        border: '1px solid var(--card-border)', borderRadius: '16px',
        padding: '24px', marginBottom: '24px', textAlign: 'center',
      }}>
        <div style={{ fontSize: '40px', marginBottom: '8px' }}>🏆</div>
        <h2 style={{ color: 'var(--text-primary)', fontSize: '20px', fontWeight: 700, marginBottom: '8px', fontFamily: 'var(--font-display)' }}>
          Doubt Community Leaderboard
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
          Help classmates. Earn points. Get recognized.
        </p>
      </div>

      {/* My stats */}
      {myStats && (
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: '14px', padding: '20px', marginBottom: '20px',
        }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '12px', fontWeight: 600, letterSpacing: '1px', textTransform: 'uppercase', marginBottom: '14px' }}>
            Your Stats
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', textAlign: 'center' }}>
            {[
              { label: 'Points', value: myStats.total_doubt_points, color: '#f5a623' },
              { label: 'Asked', value: myStats.doubts_asked, color: '#e94560' },
              { label: 'Answered', value: myStats.doubts_answered, color: '#00d4aa' },
              { label: 'Verified', value: myStats.doubts_verified, color: '#60a5fa' },
            ].map(stat => (
              <div key={stat.label}>
                <div style={{ fontSize: '24px', fontWeight: 700, color: stat.color, marginBottom: '4px', fontFamily: 'var(--font-display)' }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Badges */}
          {myStats.badges?.length > 0 && (
            <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--card-border)' }}>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>Your Badges</p>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {myStats.badges.map(badge => (
                  <span key={badge.badge_name} style={{
                    background: 'rgba(245, 166, 35, 0.1)', border: '1px solid rgba(245, 166, 35, 0.3)',
                    borderRadius: '50px', padding: '4px 12px', fontSize: '12px',
                    color: '#f5a623', fontWeight: 600,
                  }}>
                    {badge.badge_name}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Period filter */}
      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        {['weekly', 'monthly', 'alltime'].map(p => (
          <button key={p} onClick={() => setPeriod(p)} style={{
            padding: '8px 16px', borderRadius: '8px',
            border: '1px solid var(--card-border)',
            background: period === p ? '#e94560' : 'transparent',
            color: period === p ? '#ffffff' : 'var(--text-secondary)',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            transition: 'all 0.2s',
          }}>
            {p === 'weekly' ? 'This Week' : p === 'monthly' ? 'This Month' : 'All Time'}
          </button>
        ))}
      </div>

      {/* Leaderboard list */}
      {leaderboard.length === 0 ? (
        <div style={{
          background: 'var(--card-bg)', border: '1px solid var(--card-border)',
          borderRadius: '14px', padding: '40px', textAlign: 'center',
        }}>
          <div style={{ fontSize: '32px', marginBottom: '12px' }}>🤷</div>
          <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>No data yet</p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Start answering doubts to appear on the leaderboard!</p>
        </div>
      ) : (
        leaderboard.map((student, index) => (
          <div key={student.student_id} style={{
            background: index < 3 ? 'var(--card-bg)' : 'transparent',
            border: index < 3 ? '1px solid var(--card-border)' : 'none',
            borderLeft: index === 0 ? '4px solid #FFD700' : index === 1 ? '4px solid #C0C0C0' : index === 2 ? '4px solid #CD7F32' : 'none',
            borderRadius: index < 3 ? '12px' : '0',
            padding: '14px 16px', marginBottom: '8px',
            display: 'flex', alignItems: 'center', gap: '14px',
            ...(student.is_me ? { boxShadow: 'inset 0 0 0 1px rgba(233,69,96,0.3)', background: 'var(--card-bg)', borderRadius: '12px' } : {}),
          }}>
            <span style={{
              fontSize: index < 3 ? '20px' : '14px', fontWeight: 700,
              color: index === 0 ? '#FFD700' : index === 1 ? '#C0C0C0' : index === 2 ? '#CD7F32' : 'var(--text-muted)',
              minWidth: '28px', textAlign: 'center',
            }}>
              {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `#${index + 1}`}
            </span>

            <div style={{ flex: 1 }}>
              <div style={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px', marginBottom: '2px' }}>
                {student.student_name} {student.is_me ? '(You)' : ''}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '12px' }}>
                {student.section} • {student.doubts_answered} answered • {student.doubts_verified} verified
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ color: '#f5a623', fontWeight: 700, fontSize: '16px', fontFamily: 'var(--font-display)' }}>
                {student.total_doubt_points} pts
              </div>
              {student.top_badge && (
                <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{student.top_badge}</div>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
