'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import { generateStudentData, generateSectionData, generateOverviewData, generateLectureData } from '@/utils/dummyData'
import ThemeToggle from '@/components/shared/ThemeToggle'
import TeacherOverview from '@/components/teacher/TeacherOverview'
import TeacherSections from '@/components/teacher/TeacherSections'
import TeacherStudents from '@/components/teacher/TeacherStudents'
import TeacherLectures from '@/components/teacher/TeacherLectures'
import TeacherDoubts from '@/components/teacher/TeacherDoubts'

const subjectConfig = {
  physics: { icon: '⚡', color: '#60a5fa' }, chemistry: { icon: '🧪', color: '#c084fc' },
  biology: { icon: '🧬', color: '#4ade80' }, mathematics: { icon: '📐', color: '#f5a623' },
}

const navItems = [
  { id: 'overview', icon: '🏠', label: 'Overview' },
  { id: 'sections', icon: '📋', label: 'My Sections' },
  { id: 'students', icon: '👥', label: 'Students' },
  { id: 'lectures', icon: '📊', label: 'Lecture Analysis' },
  { id: 'doubts', icon: '💬', label: 'Student Doubts' },
]

export default function TeacherDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [page, setPage] = useState('overview')
  const [overview, setOverview] = useState(null)
  const [sections, setSections] = useState([])
  const [students, setStudents] = useState([])
  const [lectures, setLectures] = useState([])
  const [selectedSection, setSelectedSection] = useState(null)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [studentDetail, setStudentDetail] = useState(null)

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'teacher')) { router.push('/'); return }
    if (isAuthenticated) loadData()
  }, [authLoading, isAuthenticated])

  const loadData = async () => {
    try {
      const [ov, secs] = await Promise.all([api.getTeacherOverview(), api.getTeacherSections()])
      setOverview(ov); setSections(secs)
    } catch {
      // Use dummy data for demo
      const subject = user?.subject || 'physics'
      const dummySections = generateSectionData([
        { name: 'Grade 11 — A', grade: '11', stream: 'bio', school: 'Demo School' },
        { name: 'Grade 11 — B', grade: '11', stream: 'physical', school: 'Demo School' },
        { name: 'Grade 12 — A', grade: '12', stream: 'bio', school: 'Demo School' },
      ])
      setSections(dummySections)
      setOverview(generateOverviewData(subject, 3))
    }
  }

  const loadSectionStudents = async (sectionId) => {
    setSelectedSection(sectionId)
    try { setStudents(await api.getSectionStudents(sectionId)) }
    catch { setStudents(generateStudentData(40)) }
    setPage('students')
  }

  const loadSectionLectures = async (sectionId) => {
    setSelectedSection(sectionId)
    try { setLectures(await api.getSectionLectures(sectionId)) }
    catch { setLectures(generateLectureData()) }
    setPage('lectures')
  }

  const viewStudentDetail = async (studentId) => {
    try { setStudentDetail(await api.getStudentDetail(studentId)) }
    catch {
      const s = students.find(st => st.student_id === studentId) || {}
      setStudentDetail({
        student: { name: s.full_name || 'Student', section: 'Grade 11-A', grade: '11', stream: 'bio' },
        subject_stats: { total_attempted: s.total_questions_attempted || 40, total_correct: s.total_correct || 30, accuracy: s.accuracy || 75, current_streak: s.current_streak || 5, longest_streak: 12, weekly_score: s.weekly_score || 200 },
        lecture_performance: generateLectureData().slice(0, 6).map(l => ({ ...l, accuracy: Math.floor(Math.random() * 40) + 55, completed: Math.random() > 0.2 })),
        weak_topics: ['Gravitation', 'Energy Conservation'], strong_topics: ["Newton's Laws", 'Kinematics', 'Circular Motion'],
      })
    }
    setSelectedStudent(studentId)
  }

  const subject = user?.subject || 'physics'
  const cfg = subjectConfig[subject] || subjectConfig.physics
  const logout = () => { localStorage.removeItem('padhasathi_token'); localStorage.removeItem('padhasathi_user'); router.push('/') }

  if (authLoading) return <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--primary)', color: 'var(--text-muted)' }}>Loading...</div>

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--primary)' }}>
      {/* Sidebar */}
      <aside style={{ width: '240px', minWidth: '240px', height: '100vh', overflowY: 'auto', background: 'var(--bg-sidebar)', borderRight: '1px solid var(--card-border)', padding: '20px 14px', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ marginBottom: '20px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, background: 'linear-gradient(135deg, #e94560, #f5a623)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>पढसाथी</h2>
          <div style={{ marginTop: '12px', padding: '10px 14px', borderRadius: '12px', background: `${cfg.color}12`, border: `1px solid ${cfg.color}25` }}>
            <div style={{ fontSize: '16px', fontWeight: 700, color: cfg.color }}>{cfg.icon} {subject?.charAt(0).toUpperCase() + subject?.slice(1)}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 600, marginTop: '4px' }}>{user?.full_name}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '2px' }}>{sections.length} Section{sections.length !== 1 ? 's' : ''}</div>
          </div>
        </div>
        <nav style={{ flex: 1 }}>
          {navItems.map(n => (
            <button key={n.id} onClick={() => { setPage(n.id); setSelectedStudent(null) }}
              style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px', background: page === n.id ? `${cfg.color}12` : 'transparent', color: page === n.id ? cfg.color : 'var(--text-secondary)', border: page === n.id ? `1px solid ${cfg.color}25` : '1px solid transparent', cursor: 'pointer', fontWeight: 600, fontSize: '14px', textAlign: 'left' }}>
              <span>{n.icon}</span>{n.label}
            </button>
          ))}
        </nav>
        <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <ThemeToggle />
          <button onClick={logout} style={{ width: '100%', padding: '10px', borderRadius: '10px', background: 'rgba(255,71,87,0.08)', color: '#ff4757', border: '1px solid rgba(255,71,87,0.15)', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}>Logout</button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, height: '100vh', overflowY: 'auto', padding: '32px', background: 'var(--primary)', minWidth: 0 }}>
        {page === 'overview' && <TeacherOverview overview={overview} sections={sections} subject={subject} teacherName={user?.full_name} onViewSection={loadSectionStudents} />}
        {page === 'sections' && <TeacherSections sections={sections} subject={subject} onViewStudents={loadSectionStudents} onViewLectures={loadSectionLectures} />}
        {page === 'students' && <TeacherStudents students={students} sections={sections} selectedSection={selectedSection} onSelectSection={loadSectionStudents} onViewDetail={viewStudentDetail} studentDetail={studentDetail} selectedStudent={selectedStudent} onCloseDetail={() => setSelectedStudent(null)} subject={subject} />}
        {page === 'lectures' && <TeacherLectures lectures={lectures} sections={sections} selectedSection={selectedSection} onSelectSection={loadSectionLectures} subject={subject} />}
        {page === 'doubts' && <TeacherDoubts sections={sections.map(s => ({ section_id: s.section_id, section_name: s.section_name }))} subject={subject} />}
      </main>
    </div>
  )
}
