'use client'

const motivations = [
  { type: 'fire', message: "CEE doesn't defeat people who show up every single day." },
  { type: 'funny', message: "Your future self is watching you right now through memories. Don't embarrass them. 😅" },
  { type: 'pump', message: "Every question you solve today is one less surprise on exam day. Let's go." },
  { type: 'real', message: "The students who crack CEE aren't smarter. They just practiced more. That's you." },
  { type: 'funny', message: "Physics won't solve itself. Unfortunately. 😂 But you can." },
  { type: 'soft', message: "Small progress every day adds up to big results. You're doing great." },
  { type: 'pump', message: "Kathmandu Medical College is not a dream. It's a plan. Execute today." },
  { type: 'funny', message: "Your brain is a muscle. And today is leg day. 💪😂" },
  { type: 'fire', message: "Other students are practicing right now. So are you. That's why you'll win." },
  { type: 'real', message: "One lecture. Eight questions. Ten minutes. That's all it takes today." },
  { type: 'funny', message: "Mitochondria is the powerhouse of the cell. And you are the powerhouse of this section. 🔥" },
  { type: 'soft', message: "You showed up today. That already puts you ahead of most. Keep going." },
  { type: 'pump', message: "IOE isn't for everyone. It's for people like you who practice when no one is watching." },
  { type: 'funny', message: "Newton discovered gravity by sitting under a tree. You'll discover your rank by sitting here. 😄" },
  { type: 'fire', message: "The exam date is fixed. The question is whether YOUR preparation is." },
]

const getDailyMotivation = () => {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000)
  return motivations[dayOfYear % motivations.length]
}

const typeEmoji = { fire: '🔥', funny: '😄', pump: '💪', real: '🎯', soft: '⭐' }

export default function MotivationCard({ studentName }) {
  const motivation = getDailyMotivation()
  const firstName = (studentName || '').split(' ')[0]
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
          {motivation.message}
        </p>
      </div>
      <div style={{ fontSize: '38px', flexShrink: 0, marginLeft: '16px', opacity: 0.85 }}>
        {typeEmoji[motivation.type] || '🔥'}
      </div>
    </div>
  )
}
