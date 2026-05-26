'use client'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'

export default function Navbar({ title }) {
  const { user, logout } = useAuth()
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 32px',
      background: 'rgba(15, 52, 96, 0.5)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(233, 69, 96, 0.1)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '20px',
          fontWeight: 700,
          background: 'linear-gradient(135deg, #e94560, #f5a623)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          पढसाथी
        </h2>
        {title && (
          <>
            <span style={{ color: 'var(--text-muted)', fontSize: '20px' }}>/</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '15px', fontWeight: 500 }}>{title}</span>
          </>
        )}
      </div>

      {user && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '14px', fontWeight: 600 }}>{user.full_name}</div>
            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              {user.section_name} • {user.role}
            </div>
          </div>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '50%',
            background: 'var(--gradient-accent)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '14px',
            fontFamily: 'var(--font-display)',
          }}>
            {user.full_name?.charAt(0)}
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(255, 71, 87, 0.1)',
              color: '#ff4757',
              border: '1px solid rgba(255, 71, 87, 0.2)',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = 'rgba(255, 71, 87, 0.2)'
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = 'rgba(255, 71, 87, 0.1)'
            }}
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  )
}
