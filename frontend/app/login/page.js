'use client'
import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import ThemeToggle from '@/components/shared/ThemeToggle'

function LoginContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const role = searchParams.get('role') || 'student'
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const roleConfig = {
    student: { label: 'Student', icon: '🎓', color: '#e94560', gradient: 'linear-gradient(135deg, #e94560, #f5a623)' },
    leader: { label: 'Class Leader', icon: '⭐', color: '#00d4aa', gradient: 'linear-gradient(135deg, #00d4aa, #00b894)' },
    teacher: { label: 'Teacher', icon: '👨‍🏫', color: '#00d4aa', gradient: 'linear-gradient(135deg, #00d4aa, #3b82f6)' },
    admin: { label: 'Admin', icon: '🔐', color: '#c084fc', gradient: 'linear-gradient(135deg, #c084fc, #8b5cf6)' },
  }
  const config = roleConfig[role] || roleConfig.student
  const demoEmail = { student: 'student', leader: 'leader', teacher: 'teacher', admin: 'admin' }[role] || 'student'
  const demoPass = { student: 'student123', leader: 'leader123', teacher: 'teacher123', admin: 'admin123' }[role] || 'student123'

  const handleSubmit = async (e) => {
    e.preventDefault(); setError(''); setIsSubmitting(true)
    try {
      const userData = await login(email, password, role)
      if (userData.role === 'student') router.push('/student/dashboard')
      else if (userData.role === 'leader') router.push('/leader/dashboard')
      else if (userData.role === 'teacher') router.push('/teacher/dashboard')
      else if (userData.role === 'admin') router.push('/admin/dashboard')
    } catch (err) { setError(err.message || 'Invalid credentials') }
    finally { setIsSubmitting(false) }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--gradient-primary)', position: 'relative', overflow: 'hidden' }}>
      <div className="grid-bg" />
      <div style={{ position: 'absolute', top: '20px', right: '20px', zIndex: 10 }}><ThemeToggle /></div>
      {/* Left panel */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px', position: 'relative', minHeight: '100vh' }}>
        <div style={{ position: 'absolute', width: '500px', height: '500px', borderRadius: '50%', background: `radial-gradient(circle, ${config.color}12 0%, transparent 70%)`, animation: 'float 6s ease-in-out infinite' }} />
        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div style={{ fontSize: '80px', marginBottom: '24px', animation: 'float 3s ease-in-out infinite' }}>{config.icon}</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '48px', fontWeight: 800, background: 'linear-gradient(135deg, var(--text-primary), #e94560, #f5a623)', backgroundSize: '200% 200%', animation: 'gradientShift 4s ease infinite', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '12px' }}>पढसाथी</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px', maxWidth: '300px', lineHeight: 1.6 }}>Daily Class. Daily Practice. Daily Growth.</p>
        </div>
      </div>
      {/* Right form */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px', position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%', maxWidth: '420px', animation: 'slideInRight 0.5s ease forwards' }}>
          <button onClick={() => router.push('/')} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', background: 'none', fontSize: '14px', marginBottom: '32px', padding: '8px 0' }} onMouseOver={e => e.currentTarget.style.color = 'var(--text-primary)'} onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}>← Back to home</button>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: `${config.color}15`, border: `1px solid ${config.color}30`, borderRadius: '9999px', color: config.color, fontSize: '13px', fontWeight: 600, marginBottom: '24px' }}>{config.icon} Logging in as {config.label}</div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '28px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '15px' }}>Sign in to continue your daily practice</p>
          {error && <div style={{ padding: '14px 18px', background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: '12px', color: '#ff4757', fontSize: '14px', marginBottom: '20px' }}>⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" required className="input-field" style={{ fontSize: '15px' }} />
            </div>
            <div style={{ marginBottom: '28px' }}>
              <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '14px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter your password" required className="input-field" style={{ paddingRight: '48px', fontSize: '15px' }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '14px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--text-muted)', fontSize: '18px', padding: '4px' }}>{showPassword ? '🙈' : '👁️'}</button>
              </div>
            </div>
            <button type="submit" disabled={isSubmitting} style={{ width: '100%', padding: '16px', borderRadius: '12px', background: config.gradient, color: 'white', fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)', border: 'none', cursor: isSubmitting ? 'not-allowed' : 'pointer', opacity: isSubmitting ? 0.7 : 1, boxShadow: `0 4px 20px ${config.color}40` }}>{isSubmitting ? 'Signing in...' : `Sign in as ${config.label}`}</button>
          </form>
          <div style={{ marginTop: '32px', padding: '16px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
            <div style={{ fontWeight: 600, marginBottom: '8px', color: 'var(--text-secondary)' }}>🧪 Demo Credentials</div>
            <div>Email: <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{demoEmail}@padhasathi.com</span></div>
            <div>Password: <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{demoPass}</span></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Suspense fallback={<div style={{ minHeight: '100vh', background: 'var(--primary)' }} />}>
          <LoginContent />
        </Suspense>
      </AuthProvider>
    </ThemeProvider>
  )
}
