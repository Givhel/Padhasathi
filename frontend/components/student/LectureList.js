'use client'

const subjectColors = { physics: '#60a5fa', chemistry: '#c084fc', biology: '#4ade80', mathematics: '#f5a623' }
const subjectIcons = { physics: '📚', chemistry: '🧪', biology: '🧬', mathematics: '📐' }

export default function LectureList({ feed, subject, onSelectLecture }) {
  const filtered = feed.filter(f => f.subject === subject)
  const today = new Date().toISOString().split('T')[0]
  const todayItems = filtered.filter(f => f.upload_date === today)
  const pastItems = filtered.filter(f => f.upload_date !== today)
  const color = subjectColors[subject] || '#60a5fa'

  const getStatus = (item) => {
    if (item.all_completed) return { label: '✅ Completed', bg: 'rgba(0,212,170,0.1)', color: '#00d4aa' }
    const answered = item.questions.filter(q => q.is_completed).length
    if (answered > 0) return { label: `🔄 ${answered}/${item.questions_count}`, bg: 'rgba(245,166,35,0.1)', color: '#f5a623' }
    return { label: '📚 Not Started', bg: 'var(--card-hover)', color: 'var(--text-muted)' }
  }

  const LectureCard = ({ item }) => {
    const status = getStatus(item)
    const completed = item.all_completed
    const progress = item.student_progress || []
    const correctCount = progress.filter(p => p.is_correct).length
    const accuracy = progress.length > 0 ? Math.round((correctCount / progress.length) * 100) : 0
    return (
      <div onClick={() => onSelectLecture(item)} style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderLeft: completed ? '4px solid var(--success)' : '1px solid var(--card-border)', borderRadius: '12px', padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', transition: 'all 0.2s ease', marginBottom: '12px' }}
        onMouseOver={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-glow)' }}
        onMouseOut={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'none' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1 }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: `${color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>{subjectIcons[subject]}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '15px', color: 'var(--text-primary)' }}>{item.chapter_name} — Lecture {item.lecture_number}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
              {item.lecture_title} • {item.questions_count} questions{completed && ` • ${accuracy}% accuracy`}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ padding: '4px 12px', borderRadius: '999px', background: status.bg, color: status.color, fontSize: '12px', fontWeight: 600 }}>{status.label}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '18px' }}>→</span>
        </div>
      </div>
    )
  }

  return (
    <div>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '22px', fontWeight: 700, marginBottom: '20px', color: color, display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span>{subjectIcons[subject]}</span> {subject.charAt(0).toUpperCase() + subject.slice(1)}
      </h2>
      {filtered.length === 0 && (
        <div style={{ background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px', padding: '60px 24px', textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>📭</div>
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>No lectures yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Your class leader hasn't uploaded {subject} notes yet.</p>
        </div>
      )}
      {todayItems.length > 0 && (
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Today's Sessions</div>
          {todayItems.map(item => <LectureCard key={item.upload_id} item={item} />)}
        </div>
      )}
      {pastItems.length > 0 && (
        <div>
          <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '12px' }}>Past Sessions</div>
          {pastItems.map(item => <LectureCard key={item.upload_id} item={item} />)}
        </div>
      )}
    </div>
  )
}
