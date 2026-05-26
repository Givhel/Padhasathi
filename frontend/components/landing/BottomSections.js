'use client'
import Logo from '@/components/shared/Logo'

const features = [
  { icon: '✅', title: 'Expert Verified Questions', desc: 'Every practice question is reviewed by experienced subject teachers before reaching students — ensuring accuracy, syllabus alignment, and exam relevance. Quality you can trust, every single day.' },
  { icon: '📘', title: 'Smart Concept Summaries', desc: 'Your classroom notes become clear, engaging concept summaries with real-world examples — so students understand before they practice.' },
  { icon: '📚', title: 'CEE & IOE Aligned Questions', desc: "Every question matches the exact pattern, difficulty, and style of Nepal's most competitive entrance examinations." },
  { icon: '📊', title: 'Teacher Analytics', desc: 'Teachers see exactly who is practicing, who is struggling, and which topics need more attention — per student, per lecture.' },
  { icon: '🔥', title: 'Daily Streak System', desc: 'Built-in gamification keeps students coming back every day. Streaks, leaderboards, and points make practice feel rewarding.' },
  { icon: '📋', title: 'NEB Format Solutions', desc: "Every question comes with a complete step-by-step solution in the exact format Nepal's Board examination expects." },
  { icon: '🏆', title: 'Section Leaderboard', desc: 'Students compete within their section. Healthy competition between classmates drives daily engagement naturally.' },
  { icon: '📖', title: 'Permanent Question Bank', desc: "Every lecture's questions and solutions are saved forever. Students can revise any topic, any time, before exams." },
  { icon: '👑', title: 'Admin Control Panel', desc: 'School administrators manage everything — sections, students, leaders, teachers — from one clean dashboard.' },
  { icon: '🌙', title: 'Dark & Light Mode', desc: 'Students can study comfortably at any time of day. Padhasathi adapts to their environment and preference.' },
]

export function Features() {
  return (
    <section id="features" style={{ padding: '100px 48px', background: '#fff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <div style={{ display: 'inline-block', background: 'rgba(13,71,161,0.08)', color: '#0d47a1', padding: '6px 20px', borderRadius: '50px', fontSize: '13px', fontWeight: 600, letterSpacing: '1px', marginBottom: '16px' }}>FEATURES</div>
          <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#0a1628', fontFamily: 'Georgia, serif' }}>Everything Your School Needs</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          {features.map(f => (
            <div key={f.title} style={{ padding: '28px', borderRadius: '14px', border: '1px solid rgba(13,71,161,0.1)', background: '#f8faff' }}>
              <div style={{ fontSize: '28px', marginBottom: '14px' }}>{f.icon}</div>
              <h3 style={{ fontSize: '17px', fontWeight: 700, color: '#0a1628', marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ fontSize: '14px', color: '#4a6080', lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function WhoIsItFor() {
  const cards = [
    { role: 'Students', icon: '🎓', color: '#1e88e5', points: ['Read smart concept summaries daily', 'Practice CEE & IOE questions', 'Track streaks and compete', 'Revise from question bank anytime'] },
    { role: 'Class Leaders', icon: '⭐', color: '#f5a623', points: ["Upload today's class notes in minutes", 'Padhasathi generates everything automatically', 'Earn leader score and recognition', 'Help your entire section succeed'] },
    { role: 'Teachers', icon: '👨‍🏫', color: '#00d4aa', points: ['See student performance by lecture', 'Identify who needs attention', 'Track section-wide accuracy', 'Monitor daily engagement'] },
    { role: 'School Admin', icon: '🔐', color: '#e94560', points: ['Add schools, sections, students', 'Assign roles and subjects', 'Full control over all accounts', 'No IT knowledge required'] },
  ]
  return (
    <section style={{ padding: '100px 48px', background: '#020e1f' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#fff', fontFamily: 'Georgia, serif', marginBottom: '16px' }}>Built for Everyone in the Classroom</h2>
          <p style={{ fontSize: '18px', color: 'rgba(255,255,255,0.6)' }}>One platform. Four roles. Zero confusion.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
          {cards.map(c => (
            <div key={c.role} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${c.color}30`, borderTop: `3px solid ${c.color}`, borderRadius: '16px', padding: '28px' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{c.icon}</div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '16px' }}>{c.role}</h3>
              {c.points.map(p => (
                <div key={p} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <span style={{ color: c.color, flexShrink: 0, marginTop: '2px' }}>✓</span>
                  <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6 }}>{p}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Testimonials() {
  const testimonials = [
    { name: 'Anisha Gurung', role: 'Grade XI Student, KMC', quote: 'Before Padhasathi I would read notes and forget everything by exam time. Now I practice questions every day based on exactly what was taught in class. My Physics accuracy went from 45% to 78% in 6 weeks.', initials: 'AG', color: '#1e88e5' },
    { name: 'Mr. Raj Sharma', role: 'Physics Teacher, Trinity College', quote: 'The teacher dashboard shows me exactly which students are struggling with which topics. I can focus my revision classes where they actually matter.', initials: 'RS', color: '#00d4aa' },
    { name: 'Rahul KC', role: 'Class Leader, Grade XII', quote: "Takes me 5 minutes to upload after class. Then my entire section gets practice questions from exactly what we learned. Feels great helping 40 classmates every day.", initials: 'RK', color: '#f5a623' },
  ]
  return (
    <section style={{ padding: '100px 48px', background: '#f0f6ff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '64px' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#0a1628', fontFamily: 'Georgia, serif' }}>What Students & Teachers Say</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px' }}>
          {testimonials.map(t => (
            <div key={t.name} style={{ background: '#fff', borderRadius: '16px', padding: '32px', border: '1px solid rgba(13,71,161,0.1)' }}>
              <div style={{ fontSize: '32px', color: '#0d47a1', marginBottom: '16px', opacity: 0.3, fontFamily: 'Georgia, serif', lineHeight: 1 }}>"</div>
              <p style={{ fontSize: '15px', color: '#2a3f5f', lineHeight: 1.8, marginBottom: '24px', fontStyle: 'italic' }}>{t.quote}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', background: t.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 700, color: '#fff' }}>{t.initials}</div>
                <div><div style={{ fontWeight: 700, color: '#0a1628', fontSize: '15px' }}>{t.name}</div><div style={{ fontSize: '13px', color: '#4a6080' }}>{t.role}</div></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Pricing() {
  const items = ['Unlimited question generation', 'CEE, IOE & Board aligned questions', 'Teacher analytics dashboard', 'Admin control panel', 'Student progress tracking', 'Permanent question bank', 'Dark & light mode', 'All future updates included']
  return (
    <section id="pricing" style={{ padding: '100px 48px', background: '#fff' }}>
      <div style={{ maxWidth: '800px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ display: 'inline-block', background: 'rgba(13,71,161,0.08)', color: '#0d47a1', padding: '6px 20px', borderRadius: '50px', fontSize: '13px', fontWeight: 600, letterSpacing: '1px', marginBottom: '16px' }}>PRICING</div>
        <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#0a1628', fontFamily: 'Georgia, serif', marginBottom: '16px' }}>Simple. Transparent. Affordable.</h2>
        <p style={{ fontSize: '18px', color: '#4a6080', marginBottom: '48px', lineHeight: 1.7 }}>₹499 per month. Less than a single coaching class. Zero compromise on quality.</p>
        <div style={{ background: 'linear-gradient(135deg, #0d47a1, #1976d2)', borderRadius: '24px', padding: '48px', color: '#fff', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '200px', height: '200px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.1)' }}/>
          <div style={{ display: 'inline-block', background: '#f5a623', color: '#020e1f', padding: '6px 20px', borderRadius: '50px', fontSize: '13px', fontWeight: 700, marginBottom: '24px' }}>SCHOOL PLAN</div>

          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <div style={{ fontSize: '22px', color: 'rgba(255,255,255,0.5)', textDecoration: 'line-through', marginBottom: '4px', fontFamily: 'Georgia, serif' }}>₹9,999</div>
            <div style={{ marginBottom: '4px' }}>
              <span style={{ fontSize: '64px', fontWeight: 800, color: '#ffffff', fontFamily: 'Georgia, serif', lineHeight: 1 }}>₹5,999</span>
              <span style={{ fontSize: '16px', color: 'rgba(255,255,255,0.7)', marginLeft: '8px' }}>per student / year</span>
            </div>
            <div style={{ display: 'inline-block', background: 'rgba(245, 166, 35, 0.2)', border: '1px solid rgba(245, 166, 35, 0.4)', borderRadius: '50px', padding: '6px 20px', marginTop: '12px', marginBottom: '8px' }}>
              <span style={{ color: '#f5a623', fontSize: '14px', fontWeight: 700 }}>Just ₹499 per student per month</span>
            </div>
            <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.6)', marginTop: '8px' }}>Less than what students spend on a single coaching class</div>
          </div>

          <div style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: '10px', padding: '12px 20px', marginBottom: '28px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.7)' }}>🏫 KMC Founding Partner Rate</span>
            <span style={{ fontSize: '15px', fontWeight: 700, color: '#f5a623' }}>₹4,999 / student / year</span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', textAlign: 'left', marginBottom: '36px' }}>
            {items.map(f => (<div key={f} style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}><span style={{ color: '#f5a623', flexShrink: 0 }}>✓</span><span style={{ fontSize: '14px', opacity: 0.85 }}>{f}</span></div>))}
          </div>
          <a href="#login" style={{ display: 'inline-block', background: '#f5a623', color: '#020e1f', padding: '16px 40px', borderRadius: '10px', fontSize: '16px', fontWeight: 700, textDecoration: 'none' }}>Contact Us to Get Started →</a>
        </div>
      </div>
    </section>
  )
}

export function LoginCards() {
  const cards = [
    { role: 'Student', icon: '🎓', desc: 'Access your daily practice questions and track your progress', color: '#1e88e5', path: '/login?role=student' },
    { role: 'Class Leader', icon: '⭐', desc: "Upload today's classroom notes and help your section practice", color: '#f5a623', path: '/login?role=leader' },
    { role: 'Teacher', icon: '👨‍🏫', desc: "View your students' performance and engagement analytics", color: '#00d4aa', path: '/login?role=teacher' },
    { role: 'Admin', icon: '🔐', desc: 'Manage your school, sections, and all user accounts', color: '#e94560', path: '/login?role=admin' },
  ]
  return (
    <section id="login" style={{ padding: '100px 48px', background: '#f0f6ff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <h2 style={{ fontSize: '40px', fontWeight: 800, color: '#0a1628', fontFamily: 'Georgia, serif', marginBottom: '16px' }}>Choose Your Role to Login</h2>
          <p style={{ fontSize: '16px', color: '#4a6080' }}>Your school admin will provide your login credentials.</p>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
          {cards.map(c => (
            <a key={c.role} href={c.path} style={{ background: '#fff', border: `1px solid ${c.color}25`, borderTop: `4px solid ${c.color}`, borderRadius: '16px', padding: '32px 24px', textDecoration: 'none', display: 'block', transition: 'all 0.2s ease' }}>
              <div style={{ fontSize: '36px', marginBottom: '16px' }}>{c.icon}</div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#0a1628', marginBottom: '10px' }}>{c.role}</h3>
              <p style={{ fontSize: '13px', color: '#4a6080', lineHeight: 1.7, marginBottom: '20px' }}>{c.desc}</p>
              <div style={{ color: c.color, fontSize: '14px', fontWeight: 600 }}>Login as {c.role} →</div>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer style={{ background: '#020e1f', padding: '60px 48px 40px', color: 'rgba(255,255,255,0.6)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '48px', marginBottom: '48px' }}>
          <div>
            <Logo size="sm" dark />
            <p style={{ fontSize: '14px', lineHeight: 1.8, marginTop: '16px', maxWidth: '320px', color: 'rgba(255,255,255,0.5)' }}>Padhasathi converts daily classroom learning into daily exam practice for Nepal's Grade XI and XII students preparing for CEE, IOE, and Board examinations.</p>
          </div>
          <div>
            <h4 style={{ color: '#fff', fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>Product</h4>
            {['How It Works', 'Features', 'Pricing', 'Login'].map(l => (<div key={l} style={{ marginBottom: '10px' }}><a href={`#${l.toLowerCase().replace(' ', '-')}`} style={{ color: 'rgba(255,255,255,0.5)', textDecoration: 'none', fontSize: '14px' }}>{l}</a></div>))}
          </div>
          <div>
            <h4 style={{ color: '#fff', fontSize: '15px', fontWeight: 700, marginBottom: '16px' }}>Contact</h4>
            <p style={{ fontSize: '14px', lineHeight: 1.8 }}>Interested in bringing Padhasathi to your school?</p>
            <a href="mailto:hello@padhasathi.com" style={{ color: '#f5a623', fontSize: '14px', fontWeight: 600, textDecoration: 'none' }}>hello@padhasathi.com</a>
          </div>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <span style={{ fontSize: '13px' }}>© 2025 Padhasathi. Built for Nepal's students. 🇳🇵</span>
          <span style={{ fontSize: '13px' }}>"Learn Today. Conquer Tomorrow."</span>
        </div>
      </div>
    </footer>
  )
}
