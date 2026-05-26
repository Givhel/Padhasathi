'use client'

export default function Logo({ size = 'md', dark = false }) {
  const sizes = { sm: 32, md: 48, lg: 80 }
  const s = sizes[size]
  const textColor = dark ? '#ffffff' : '#0d47a1'
  const subColor = dark ? 'rgba(255,255,255,0.7)' : '#1976d2'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
      <svg width={s} height={s} viewBox="0 0 120 130">
        <path d="M60 0 L120 20 L120 70 Q120 110 60 130 Q0 110 0 70 L0 20 Z" fill="#0d47a1" stroke="#1e88e5" strokeWidth="1"/>
        <rect x="22" y="32" width="28" height="66" rx="3" fill="white" opacity="0.95"/>
        <rect x="70" y="32" width="28" height="66" rx="3" fill="white" opacity="0.85"/>
        <line x1="60" y1="32" x2="60" y2="98" stroke="#0d47a1" strokeWidth="3"/>
        <line x1="28" y1="48" x2="46" y2="48" stroke="#0d47a1" strokeWidth="1.5" opacity="0.6"/>
        <line x1="28" y1="58" x2="46" y2="58" stroke="#0d47a1" strokeWidth="1.5" opacity="0.6"/>
        <line x1="28" y1="68" x2="46" y2="68" stroke="#0d47a1" strokeWidth="1.5" opacity="0.6"/>
        <line x1="74" y1="48" x2="92" y2="48" stroke="#0d47a1" strokeWidth="1.5" opacity="0.6"/>
        <line x1="74" y1="58" x2="92" y2="58" stroke="#0d47a1" strokeWidth="1.5" opacity="0.6"/>
        <line x1="74" y1="68" x2="92" y2="68" stroke="#0d47a1" strokeWidth="1.5" opacity="0.6"/>
        <circle cx="60" cy="116" r="6" fill="#f5a623"/>
      </svg>
      <div>
        <div style={{ fontSize: size === 'sm' ? '16px' : size === 'md' ? '22px' : '32px', fontWeight: 800, color: textColor, fontFamily: 'Georgia, serif', lineHeight: 1, letterSpacing: '1px' }}>पढसाथी</div>
        <div style={{ fontSize: size === 'sm' ? '10px' : size === 'md' ? '13px' : '18px', fontWeight: 500, color: subColor, letterSpacing: '3px', fontFamily: 'Arial, sans-serif' }}>PADHASATHI</div>
      </div>
    </div>
  )
}
