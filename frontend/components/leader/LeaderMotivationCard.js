'use client'

const leaderMotivations = [
  { msg: "Your notes today = your classmates' confidence tomorrow. Make it count. 🎯", icon: '🎯' },
  { msg: "You're not just uploading notes. You're building someone's CEE score. 💪", icon: '💪' },
  { msg: "The best leaders show up even when they don't feel like it. Upload today. 🔥", icon: '🔥' },
  { msg: "Your section is counting on you. 5 minutes of notes = 8 questions for everyone. ⚡", icon: '⚡' },
  { msg: "Future doctors and engineers start with notes like yours. No pressure. 😄", icon: '😄' },
  { msg: "Class leader isn't just a title. It's a responsibility you're crushing. 🌟", icon: '🌟' },
  { msg: "Small effort from you = big impact for 40 classmates. That's leverage. 💡", icon: '💡' },
  { msg: "Upload today's notes and watch your leader score climb. Let's go! 🚀", icon: '🚀' },
]

const getDailyMotivation = () => {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  return leaderMotivations[dayOfYear % leaderMotivations.length]
}

export default function LeaderMotivationCard({ leaderName }) {
  const motivation = getDailyMotivation()
  const firstName = (leaderName || '').split(' ')[0]
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div style={{
      background: 'var(--card-bg)',
      border: '1px solid var(--card-border)',
      borderRadius: '16px',
      padding: '20px 24px',
      marginBottom: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      boxShadow: 'var(--shadow-card)',
      animation: 'slideInUp 0.4s ease forwards'
    }}>
      <div>
        <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '4px', fontWeight: 500 }}>
          {greeting}, {firstName}! 👋
        </p>
        <p style={{ fontSize: '15px', color: 'var(--text-primary)', fontWeight: 600, lineHeight: 1.6, maxWidth: '520px' }}>
          {motivation.msg}
        </p>
      </div>
      <div style={{ fontSize: '38px', flexShrink: 0, marginLeft: '16px', opacity: 0.85 }}>
        {motivation.icon}
      </div>
    </div>
  )
}
