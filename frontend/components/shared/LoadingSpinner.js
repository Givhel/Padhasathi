'use client'

export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '24px',
      padding: '64px',
      minHeight: '300px',
    }}>
      <div style={{
        width: '48px',
        height: '48px',
        border: '3px solid rgba(233, 69, 96, 0.15)',
        borderTopColor: '#e94560',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <p style={{
        color: 'var(--text-secondary)',
        fontFamily: 'var(--font-body)',
        fontSize: '15px',
      }}>
        {text}
      </p>
    </div>
  )
}
