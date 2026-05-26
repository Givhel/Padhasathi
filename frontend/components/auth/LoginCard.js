'use client'
export default function LoginCard({ role, icon, title, subtitle, color, onClick, available = true }) {
  return (
    <button onClick={available ? onClick : undefined} style={{ width: '260px', padding: '32px 24px', background: 'linear-gradient(145deg, rgba(15,52,96,0.8), rgba(22,36,71,0.9))', border: `1px solid ${available ? color + '22' : 'rgba(255,255,255,0.05)'}`, borderRadius: '20px', textAlign: 'center', cursor: available ? 'pointer' : 'default', transition: 'all 0.3s', opacity: available ? 1 : 0.5, position: 'relative', overflow: 'hidden' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon}</div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>{title}</h3>
      <p style={{ color: available ? color : 'var(--text-muted)', fontSize: '14px', fontWeight: 600 }}>{subtitle}</p>
    </button>
  )
}
