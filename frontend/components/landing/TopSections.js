'use client'
import Logo from '@/components/shared/Logo'

export function Navbar() {
  return (
    <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', borderBottom: '1px solid rgba(13,71,161,0.1)', padding: '0 48px', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <Logo size="sm" />
      <div style={{ display: 'flex', gap: '32px', alignItems: 'center' }}>
        <a href="#how-it-works" style={{ color: '#4a6080', fontSize: '15px', textDecoration: 'none', fontWeight: 500 }}>How it Works</a>
        <a href="#features" style={{ color: '#4a6080', fontSize: '15px', textDecoration: 'none', fontWeight: 500 }}>Features</a>
        <a href="#pricing" style={{ color: '#4a6080', fontSize: '15px', textDecoration: 'none', fontWeight: 500 }}>Pricing</a>
        <a href="#login" style={{ background: '#0d47a1', color: '#fff', padding: '10px 24px', borderRadius: '8px', fontSize: '15px', fontWeight: 600, textDecoration: 'none' }}>Login →</a>
      </div>
    </nav>
  )
}

export function Hero() {
  return (
    <section style={{ minHeight: '100vh', background: 'linear-gradient(160deg, #020e1f 0%, #0d2547 50%, #0d47a1 100%)', display: 'flex', alignItems: 'center', padding: '120px 48px 80px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: '-200px', right: '-200px', width: '600px', height: '600px', borderRadius: '50%', border: '1px solid rgba(30,136,229,0.2)', pointerEvents: 'none' }}/>
      <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '400px', height: '400px', borderRadius: '50%', border: '1px solid rgba(30,136,229,0.15)', pointerEvents: 'none' }}/>
      <div style={{ position: 'absolute', bottom: '120px', left: '10%', width: '8px', height: '8px', borderRadius: '50%', background: '#f5a623' }}/>

      <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', background: 'rgba(245,166,35,0.15)', border: '1px solid rgba(245,166,35,0.3)', borderRadius: '50px', padding: '6px 16px', marginBottom: '32px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#f5a623' }}/>
            <span style={{ color: '#f5a623', fontSize: '13px', fontWeight: 600, letterSpacing: '1px' }}>BUILT FOR NEPAL'S XI & XII STUDENTS</span>
          </div>
          <h1 style={{ fontSize: '56px', fontWeight: 800, color: '#fff', lineHeight: 1.15, marginBottom: '24px', fontFamily: 'Georgia, serif' }}>Learn Today.<br/><span style={{ color: '#f5a623' }}>Conquer</span><br/>Tomorrow.</h1>
          <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, marginBottom: '40px', maxWidth: '480px' }}>Padhasathi converts daily classroom notes into curriculum-aligned CEE, IOE, and Board practice questions — so your students practice every single day, not just before exams.</p>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <a href="#login" style={{ background: '#f5a623', color: '#020e1f', padding: '16px 32px', borderRadius: '10px', fontSize: '16px', fontWeight: 700, textDecoration: 'none' }}>Get Started Free →</a>
            <a href="#how-it-works" style={{ background: 'transparent', color: '#fff', padding: '16px 32px', borderRadius: '10px', fontSize: '16px', fontWeight: 600, textDecoration: 'none', border: '1px solid rgba(255,255,255,0.3)' }}>See How It Works</a>
          </div>
          <div style={{ display: 'flex', gap: '24px', marginTop: '48px', flexWrap: 'wrap' }}>
            {[{ label: 'CEE Aligned', icon: '🎯' }, { label: 'IOE Ready', icon: '⚙️' }, { label: 'NEB Board', icon: '📋' }, { label: 'Exam Aligned', icon: '📘' }, { label: 'Expert Verified', icon: '✅' }].map(b => (
              <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: 500 }}><span>{b.icon}</span><span>{b.label}</span></div>
            ))}
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '20px', padding: '32px', backdropFilter: 'blur(10px)' }}>
          <div style={{ background: '#0d2547', borderRadius: '12px', padding: '20px', marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: '#64b5f6', letterSpacing: '2px', marginBottom: '8px' }}>PHYSICS — MODERN PHYSICS, LECTURE 1</div>
            <div style={{ fontSize: '14px', color: '#fff', fontWeight: 600, marginBottom: '12px' }}>What You Learned Today</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}>The photoelectric effect shows that light behaves as particles called photons. When photons hit a metal surface, they can knock out electrons — this is the foundation of modern quantum physics...</div>
          </div>
          <div style={{ background: '#0d2547', borderRadius: '12px', padding: '20px' }}>
            <div style={{ fontSize: '13px', color: '#fff', fontWeight: 600, marginBottom: '16px' }}>Question 1 of 8 — MEDIUM — CEE</div>
            <div style={{ fontSize: '13px', color: 'rgba(255,255,255,0.85)', marginBottom: '12px' }}>The work function of sodium is 2.3 eV. What is the threshold frequency?</div>
            {['A. 5.6 × 10¹⁴ Hz', 'B. 4.2 × 10¹⁴ Hz', 'C. 6.8 × 10¹⁴ Hz', 'D. 3.1 × 10¹⁴ Hz'].map((o, i) => (
              <div key={i} style={{ padding: '8px 12px', borderRadius: '6px', marginBottom: '6px', fontSize: '12px', background: i === 0 ? 'rgba(0,212,170,0.15)' : 'rgba(255,255,255,0.05)', border: i === 0 ? '1px solid rgba(0,212,170,0.4)' : '1px solid rgba(255,255,255,0.1)', color: i === 0 ? '#00d4aa' : 'rgba(255,255,255,0.6)' }}>{o}{i === 0 ? ' ✓' : ''}</div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export function StatsBar() {
  return (
    <section style={{ background: '#0d47a1', padding: '40px 48px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px', textAlign: 'center' }}>
        {[{ n: '₹499', l: 'Per Student Per Month — Less Than One Coaching Class' }, { n: '3×', l: 'More Practice Than Traditional Methods' }, { n: 'CEE + IOE', l: 'Exam Pattern Aligned Questions' }, { n: '100%', l: 'Based on Your Classroom Notes' }].map(s => (
          <div key={s.l}><div style={{ fontSize: '36px', fontWeight: 800, color: '#fff', fontFamily: 'Georgia, serif', marginBottom: '8px' }}>{s.n}</div><div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>{s.l}</div></div>
        ))}
      </div>
    </section>
  )
}

export function HowItWorks() {
  const steps = [
    { step: '01', icon: '📝', title: 'Class Leader Uploads Notes', desc: "Each section's class leader uploads today's classroom notes — formulas, concepts, examples — in a simple structured form after class." },
    { step: '02', icon: '⚡', title: 'Questions Built From Your Classroom', desc: "Padhasathi instantly creates a concept summary and 8 real CEE, IOE, and Board-style practice questions — built directly from what your teacher taught that day." },
    { step: '03', icon: '✅', title: 'Experts Verify Every Question', desc: 'Before questions reach students, experienced subject teachers review them for accuracy, syllabus alignment, and exam relevance. Zero compromise on quality.' },
    { step: '04', icon: '🎯', title: 'Students Practice Daily', desc: 'Students read the concept summary, solve verified questions, get instant feedback, and see step-by-step NEB format solutions.' },
  ]
  return (
    <section id="how-it-works" style={{ padding: '100px 48px', background: '#f0f6ff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,71,161,0.08)', color: '#0d47a1', padding: '6px 20px', borderRadius: '50px', fontSize: '13px', fontWeight: 600, letterSpacing: '1px', marginBottom: '16px' }}>HOW IT WORKS</div>
          <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#0a1628', fontFamily: 'Georgia, serif', marginBottom: '16px' }}>Three Steps. Daily Practice. Real Results.</h2>
          <p style={{ fontSize: '18px', color: '#4a6080', maxWidth: '560px', margin: '0 auto', lineHeight: 1.7 }}>Padhasathi connects what happens in the classroom to what appears on the exam.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '32px' }}>
          {steps.map(item => (
            <div key={item.step} style={{ background: '#fff', borderRadius: '16px', padding: '36px', border: '1px solid rgba(13,71,161,0.1)', position: 'relative', overflow: 'hidden' }}>
              <div style={{ position: 'absolute', top: '24px', right: '24px', fontSize: '48px', fontWeight: 900, color: 'rgba(13,71,161,0.06)', fontFamily: 'Georgia, serif' }}>{item.step}</div>
              <div style={{ fontSize: '36px', marginBottom: '20px' }}>{item.icon}</div>
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#0a1628', marginBottom: '12px', fontFamily: 'Georgia, serif' }}>{item.title}</h3>
              <p style={{ fontSize: '15px', color: '#4a6080', lineHeight: 1.8 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
