'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { api } from '@/utils/api'
import ThemeToggle from '@/components/shared/ThemeToggle'

export default function AdminDashboard() {
  const router = useRouter()
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const [view, setView] = useState('overview')
  const [stats, setStats] = useState(null)
  const [schools, setSchools] = useState([])
  const [sections, setSections] = useState([])
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // 'school','section','user'
  const [form, setForm] = useState({})
  const [filters, setFilters] = useState({})
  const [success, setSuccess] = useState(null)
  // Edit user state
  const [editModal, setEditModal] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState('')
  const [editSuccess, setEditSuccess] = useState('')

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'admin')) { router.push('/'); return }
    if (isAuthenticated) loadData()
  }, [authLoading, isAuthenticated])

  const loadData = async () => {
    setLoading(true)
    try {
      const [s, sc, sec, u] = await Promise.all([api.getAdminStats(), api.getSchools(), api.getSections(), api.getUsers()])
      setStats(s); setSchools(sc); setSections(sec); setUsers(u)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  const handleCreate = async (type) => {
    try {
      if (type === 'school') { await api.createSchool(form) }
      else if (type === 'section') { await api.createSection(form) }
      else if (type === 'user') { const res = await api.createUser(form); setSuccess(`User created! Email: ${res.email}, Password: ${form.password}`) }
      setModal(null); setForm({}); loadData()
    } catch (e) { alert(e.message) }
  }

  const handleDelete = async (type, id) => {
    if (!confirm('Are you sure?')) return
    try {
      if (type === 'school') await api.deleteSchool(id)
      else if (type === 'section') await api.deleteSection(id)
      else if (type === 'user') await api.deleteUser(id)
      loadData()
    } catch (e) { alert(e.message) }
  }

  const handleEditUser = (u) => {
    setEditingUser(u)
    setEditForm({
      full_name: u.full_name || '', email: u.email || '', password: '',
      role: u.role || '', section_id: u.section_id || '', school_id: u.school_id || '',
      grade: u.grade || '', stream: u.stream || '',
    })
    setEditError(''); setEditSuccess(''); setEditModal(true)
  }

  const handleSaveEdit = async () => {
    setEditLoading(true); setEditError('')
    try {
      const payload = {}
      if (editForm.full_name) payload.full_name = editForm.full_name
      if (editForm.email) payload.email = editForm.email
      if (editForm.password) payload.password = editForm.password
      if (editForm.role) payload.role = editForm.role
      if (editForm.section_id) payload.section_id = parseInt(editForm.section_id)
      if (editForm.school_id) payload.school_id = parseInt(editForm.school_id)
      if (editForm.grade) payload.grade = editForm.grade
      if (editForm.stream) payload.stream = editForm.stream
      const res = await api.updateUser(editingUser.id, payload)
      if (res.message) {
        setEditSuccess('User updated successfully!')
        loadData()
        setTimeout(() => { setEditModal(false); setEditingUser(null); setEditSuccess('') }, 1200)
      }
    } catch (e) { setEditError(e.message || 'Failed to update user') }
    setEditLoading(false)
  }

  const logout = () => { localStorage.removeItem('padhasathi_token'); localStorage.removeItem('padhasathi_user'); router.push('/') }

  if (authLoading || loading) return <div style={{ minHeight: '100vh', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>Loading...</div>

  const navItems = [
    { id: 'overview', icon: '🏠', label: 'Overview' },
    { id: 'schools', icon: '🏫', label: 'Schools' },
    { id: 'sections', icon: '📋', label: 'Sections' },
    { id: 'users', icon: '👥', label: 'Users' },
  ]

  const cardStyle = { padding: '20px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '16px' }
  const btnPrimary = { padding: '10px 20px', borderRadius: '10px', background: 'var(--gradient-accent)', color: '#fff', fontWeight: 700, border: 'none', cursor: 'pointer', fontSize: '14px' }
  const btnDanger = { padding: '6px 14px', borderRadius: '8px', background: 'rgba(255,71,87,0.1)', color: '#ff4757', border: '1px solid rgba(255,71,87,0.2)', cursor: 'pointer', fontSize: '12px' }
  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: '10px', background: 'var(--input-bg)', border: '1px solid var(--input-border)', color: 'var(--text-primary)', fontSize: '14px', marginBottom: '12px', outline: 'none' }
  const labelStyle = { display: 'block', marginBottom: '6px', color: 'var(--text-secondary)', fontWeight: 500, fontSize: '13px' }

  return (
    <div style={{ display: 'flex', width: '100vw', height: '100vh', overflow: 'hidden', background: 'var(--primary)' }}>
      {/* Sidebar */}
      <aside style={{ width: '240px', minWidth: '240px', height: '100vh', overflowY: 'auto', background: 'var(--bg-sidebar)', borderRight: '1px solid var(--card-border)', padding: '24px 16px', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 800, background: 'linear-gradient(135deg, #e94560, #f5a623)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>पढसाथी</h2>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Admin Panel</div>
        </div>
        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {navItems.map(item => (
            <button key={item.id} onClick={() => setView(item.id)} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px', fontSize: '14px', fontWeight: view === item.id ? 600 : 400, background: view === item.id ? 'var(--sidebar-active-bg)' : 'transparent', color: view === item.id ? '#e94560' : 'var(--text-secondary)', border: view === item.id ? '1px solid var(--sidebar-active-border)' : '1px solid transparent', cursor: 'pointer', textAlign: 'left', width: '100%', transition: 'all 0.2s' }}>
              <span>{item.icon}</span>{item.label}
            </button>
          ))}
        </nav>
        <button onClick={logout} style={{ marginTop: '16px', padding: '10px', borderRadius: '10px', background: 'rgba(255,71,87,0.08)', color: '#ff4757', border: '1px solid rgba(255,71,87,0.15)', cursor: 'pointer', fontSize: '13px', fontWeight: 600, width: '100%' }}>Logout</button>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, height: '100vh', overflowY: 'auto', padding: '32px', background: 'var(--primary)', minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}><ThemeToggle /></div>
        {/* Success banner */}
        {success && <div style={{ padding: '16px', background: 'rgba(0,212,170,0.1)', border: '1px solid rgba(0,212,170,0.2)', borderRadius: '12px', marginBottom: '20px', color: '#00d4aa', fontSize: '14px', display: 'flex', justifyContent: 'space-between' }}><span>✅ {success}</span><button onClick={() => setSuccess(null)} style={{ background: 'none', color: '#00d4aa', cursor: 'pointer', fontSize: '16px' }}>✕</button></div>}

        {/* Overview */}
        {view === 'overview' && (
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700, marginBottom: '24px' }}>📊 Overview</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              {[
                { label: 'Schools', value: stats?.total_schools || 0, color: '#3b82f6', icon: '🏫' },
                { label: 'Students', value: stats?.total_students || 0, color: '#00d4aa', icon: '🎓' },
                { label: 'Leaders', value: stats?.total_leaders || 0, color: '#f5a623', icon: '⭐' },
                { label: 'Sections', value: stats?.active_sections || 0, color: '#c084fc', icon: '📋' },
                { label: 'Questions', value: stats?.total_questions_generated || 0, color: '#e94560', icon: '📝' },
                { label: 'Uploads', value: stats?.total_uploads || 0, color: '#60a5fa', icon: '📤' },
              ].map((s, i) => (
                <div key={i} style={cardStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <span>{s.icon}</span><span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.label}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '28px', fontWeight: 800, color: s.color }}>{s.value}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Schools */}
        {view === 'schools' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700 }}>🏫 Schools</h2>
              <button onClick={() => { setForm({}); setModal('school') }} style={btnPrimary}>+ Add School</button>
            </div>
            <div style={{ ...cardStyle, overflow: 'hidden', padding: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px 80px', padding: '12px 20px', background: 'rgba(255,255,255,0.03)', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                <span>School</span><span>Students</span><span>Sections</span><span>Active</span><span>Action</span>
              </div>
              {schools.map(s => (
                <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr 100px 100px 80px 80px', padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.04)', alignItems: 'center', fontSize: '14px' }}>
                  <div><div style={{ fontWeight: 600 }}>{s.name}</div><div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.address}</div></div>
                  <span>{s.students_count}</span><span>{s.sections_count}</span>
                  <span style={{ color: s.is_active ? '#00d4aa' : '#ff4757' }}>{s.is_active ? '✅' : '❌'}</span>
                  <button onClick={() => handleDelete('school', s.id)} style={btnDanger}>Delete</button>
                </div>
              ))}
              {schools.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No schools yet</div>}
            </div>
          </div>
        )}

        {/* Sections */}
        {view === 'sections' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700 }}>📋 Sections</h2>
              <button onClick={() => { setForm({}); setModal('section') }} style={btnPrimary}>+ Add Section</button>
            </div>
            <div style={{ ...cardStyle, overflow: 'hidden', padding: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px 100px 80px', padding: '12px 20px', background: 'rgba(255,255,255,0.03)', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                <span>Section</span><span>School</span><span>Stream</span><span>Students</span><span>Action</span>
              </div>
              {sections.map(s => (
                <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px 100px 80px', padding: '14px 20px', borderTop: '1px solid rgba(255,255,255,0.04)', alignItems: 'center', fontSize: '14px' }}>
                  <span style={{ fontWeight: 600 }}>Grade {s.grade} — {s.name}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{s.school_name}</span>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: s.stream === 'bio' ? 'rgba(74,222,128,0.1)' : 'rgba(245,166,35,0.1)', color: s.stream === 'bio' ? '#4ade80' : '#f5a623', fontSize: '11px', fontWeight: 600, display: 'inline-block', textAlign: 'center' }}>{s.stream}</span>
                  <span>{s.students_count}</span>
                  <button onClick={() => handleDelete('section', s.id)} style={btnDanger}>Delete</button>
                </div>
              ))}
              {sections.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No sections yet</div>}
            </div>
          </div>
        )}

        {/* Users */}
        {view === 'users' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 700 }}>👥 Users</h2>
              <button onClick={() => { setForm({ role: 'student' }); setModal('user') }} style={btnPrimary}>+ Add User</button>
            </div>
            {/* Filters */}
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
              {['student', 'leader', 'teacher'].map(r => (
                <button key={r} onClick={() => { const f = { ...filters, role: filters.role === r ? null : r }; setFilters(f); api.getUsers(f).then(setUsers) }}
                  style={{ padding: '8px 16px', borderRadius: '999px', background: filters.role === r ? 'rgba(233,69,96,0.1)' : 'rgba(255,255,255,0.03)', color: filters.role === r ? '#e94560' : 'var(--text-muted)', border: `1px solid ${filters.role === r ? 'rgba(233,69,96,0.2)' : 'rgba(255,255,255,0.06)'}`, cursor: 'pointer', fontSize: '13px', fontWeight: 500, textTransform: 'capitalize' }}>{r}s</button>
              ))}
            </div>
            <div style={{ ...cardStyle, overflow: 'hidden', padding: 0 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px 1fr 80px 100px', padding: '12px 20px', background: 'rgba(255,255,255,0.03)', fontSize: '12px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                <span>Name</span><span>Email</span><span>Role</span><span>Section</span><span>Active</span><span>Actions</span>
              </div>
              {users.map(u => (
                <div key={u.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 80px 1fr 80px 100px', padding: '12px 20px', borderTop: '1px solid rgba(255,255,255,0.04)', alignItems: 'center', fontSize: '13px' }}>
                  <span style={{ fontWeight: 600 }}>{u.full_name}</span>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>{u.email}</span>
                  <span style={{ padding: '2px 8px', borderRadius: '999px', background: u.role === 'leader' ? 'rgba(0,212,170,0.1)' : 'rgba(96,165,250,0.1)', color: u.role === 'leader' ? '#00d4aa' : '#60a5fa', fontSize: '11px', fontWeight: 600, textTransform: 'capitalize' }}>{u.role}</span>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{u.section_name || '—'}</span>
                  <span>{u.is_active ? '✅' : '❌'}</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button onClick={() => handleEditUser(u)} style={{ padding: '4px 10px', borderRadius: '6px', background: 'rgba(96,165,250,0.1)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.2)', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>✏️</button>
                    <button onClick={() => handleDelete('user', u.id)} style={{ ...btnDanger, padding: '4px 10px' }}>✕</button>
                  </div>
                </div>
              ))}
              {users.length === 0 && <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>No users found</div>}
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {modal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ width: '100%', maxWidth: '480px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '20px', padding: '32px', position: 'relative' }}>
            <button onClick={() => { setModal(null); setForm({}) }} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer' }}>✕</button>

            {modal === 'school' && (<>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '20px' }}>🏫 Add School</h3>
              <label style={labelStyle}>School Name *</label>
              <input style={inputStyle} placeholder="e.g. Kathmandu Model College" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
              <label style={labelStyle}>Address</label>
              <input style={inputStyle} placeholder="e.g. Bagbazar, Kathmandu" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} />
              <label style={labelStyle}>Contact Email</label>
              <input style={inputStyle} placeholder="e.g. info@school.edu.np" value={form.contact_email || ''} onChange={e => setForm({ ...form, contact_email: e.target.value })} />
              <button onClick={() => handleCreate('school')} disabled={!form.name} style={{ ...btnPrimary, width: '100%', padding: '14px', marginTop: '8px', opacity: form.name ? 1 : 0.5 }}>Create School</button>
            </>)}

            {modal === 'section' && (<>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '20px' }}>📋 Add Section</h3>
              <label style={labelStyle}>School *</label>
              <select style={{ ...inputStyle, appearance: 'auto' }} value={form.school_id || ''} onChange={e => setForm({ ...form, school_id: parseInt(e.target.value) })}>
                <option value="">Select school...</option>
                {schools.map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>{s.name}</option>)}
              </select>
              <label style={labelStyle}>Section Name *</label>
              <input style={inputStyle} placeholder="e.g. A, B, C" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} />
              <label style={labelStyle}>Grade *</label>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
                {['11', '12'].map(g => <button key={g} onClick={() => setForm({ ...form, grade: g })} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: form.grade === g ? 'rgba(233,69,96,0.1)' : 'rgba(255,255,255,0.03)', color: form.grade === g ? '#e94560' : 'var(--text-muted)', border: `1px solid ${form.grade === g ? 'rgba(233,69,96,0.2)' : 'rgba(255,255,255,0.06)'}`, cursor: 'pointer', fontWeight: 600 }}>Grade {g}</button>)}
              </div>
              <label style={labelStyle}>Stream *</label>
              <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
                {[{ v: 'bio', l: '🧬 Biology' }, { v: 'physical', l: '📐 Physical' }].map(s => <button key={s.v} onClick={() => setForm({ ...form, stream: s.v })} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: form.stream === s.v ? 'rgba(0,212,170,0.1)' : 'rgba(255,255,255,0.03)', color: form.stream === s.v ? '#00d4aa' : 'var(--text-muted)', border: `1px solid ${form.stream === s.v ? 'rgba(0,212,170,0.2)' : 'rgba(255,255,255,0.06)'}`, cursor: 'pointer', fontWeight: 600 }}>{s.l}</button>)}
              </div>
              <button onClick={() => handleCreate('section')} disabled={!form.school_id || !form.name || !form.grade || !form.stream} style={{ ...btnPrimary, width: '100%', padding: '14px', opacity: (form.school_id && form.name && form.grade && form.stream) ? 1 : 0.5 }}>Create Section</button>
            </>)}

            {modal === 'user' && (<>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '20px' }}>👤 Add User</h3>
              <label style={labelStyle}>Full Name *</label>
              <input style={inputStyle} placeholder="Full name" value={form.full_name || ''} onChange={e => setForm({ ...form, full_name: e.target.value })} />
              <label style={labelStyle}>Email *</label>
              <input style={inputStyle} placeholder="email@example.com" value={form.email || ''} onChange={e => setForm({ ...form, email: e.target.value })} />
              <label style={labelStyle}>Password *</label>
              <input style={inputStyle} placeholder="Initial password" value={form.password || ''} onChange={e => setForm({ ...form, password: e.target.value })} />
              <label style={labelStyle}>Role *</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                {['student', 'leader', 'teacher'].map(r => <button key={r} onClick={() => setForm({ ...form, role: r })} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: form.role === r ? 'rgba(233,69,96,0.1)' : 'rgba(255,255,255,0.03)', color: form.role === r ? '#e94560' : 'var(--text-muted)', border: `1px solid ${form.role === r ? 'rgba(233,69,96,0.2)' : 'rgba(255,255,255,0.06)'}`, cursor: 'pointer', fontWeight: 600, textTransform: 'capitalize', fontSize: '13px' }}>{r}</button>)}
              </div>
              {form.role === 'teacher' && (<>
                <label style={labelStyle}>Subject *</label>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {['physics', 'chemistry', 'biology', 'mathematics'].map(s => <button key={s} onClick={() => setForm({ ...form, subject: s })} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: form.subject === s ? 'rgba(0,212,170,0.1)' : 'rgba(255,255,255,0.03)', color: form.subject === s ? '#00d4aa' : 'var(--text-muted)', border: `1px solid ${form.subject === s ? 'rgba(0,212,170,0.2)' : 'rgba(255,255,255,0.06)'}`, cursor: 'pointer', fontWeight: 600, textTransform: 'capitalize', fontSize: '12px' }}>{s}</button>)}
                </div>
              </>)}
              <label style={labelStyle}>School</label>
              <select style={{ ...inputStyle, appearance: 'auto' }} value={form.school_id || ''} onChange={e => setForm({ ...form, school_id: parseInt(e.target.value) || '' })}>
                <option value="">Select...</option>
                {schools.map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>{s.name}</option>)}
              </select>
              <label style={labelStyle}>Grade & Stream</label>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                <select style={{ ...inputStyle, flex: 1, appearance: 'auto' }} value={form.grade || ''} onChange={e => setForm({ ...form, grade: e.target.value })}><option value="">Grade</option><option value="11">XI</option><option value="12">XII</option></select>
                <select style={{ ...inputStyle, flex: 1, appearance: 'auto' }} value={form.stream || ''} onChange={e => setForm({ ...form, stream: e.target.value })}><option value="">Stream</option><option value="bio">Biology</option><option value="physical">Physical</option></select>
              </div>
              <label style={labelStyle}>Section {form.role === 'teacher' ? '(assigned for dashboard)' : ''}</label>
              <select style={{ ...inputStyle, appearance: 'auto' }} value={form.section_id || ''} onChange={e => setForm({ ...form, section_id: parseInt(e.target.value) || '' })}>
                <option value="">Select section...</option>
                {sections.filter(s => (!form.school_id || s.school_id === form.school_id) && (!form.grade || s.grade === form.grade) && (!form.stream || s.stream === form.stream)).map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>Grade {s.grade} — {s.name} ({s.stream})</option>)}
              </select>
              <button onClick={() => handleCreate('user')} disabled={!form.full_name || !form.email || !form.password} style={{ ...btnPrimary, width: '100%', padding: '14px', marginTop: '4px', opacity: (form.full_name && form.email && form.password) ? 1 : 0.5 }}>Create User</button>
            </>)}
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editModal && editingUser && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, padding: '20px' }}>
          <div style={{ width: '100%', maxWidth: '520px', background: 'var(--card-bg)', border: '1px solid var(--card-border)', borderRadius: '20px', padding: '28px', maxHeight: '90vh', overflowY: 'auto', position: 'relative' }}>
            <button onClick={() => { setEditModal(false); setEditingUser(null) }} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer', border: 'none' }}>✕</button>

            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '4px' }}>✏️ Edit User</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px' }}>{editingUser.email}</p>

            {editError && <div style={{ padding: '10px 14px', background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: '10px', color: '#ff4757', fontSize: '13px', marginBottom: '16px' }}>⚠️ {editError}</div>}
            {editSuccess && <div style={{ padding: '10px 14px', background: 'rgba(0,212,170,0.1)', border: '1px solid rgba(0,212,170,0.2)', borderRadius: '10px', color: '#00d4aa', fontSize: '13px', marginBottom: '16px' }}>✅ {editSuccess}</div>}

            <label style={labelStyle}>Full Name</label>
            <input style={inputStyle} value={editForm.full_name} onChange={e => setEditForm({ ...editForm, full_name: e.target.value })} />

            <label style={labelStyle}>Email</label>
            <input style={inputStyle} type="email" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} />

            <label style={labelStyle}>New Password <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(leave blank to keep current)</span></label>
            <input style={inputStyle} type="password" placeholder="Leave blank to keep current password" value={editForm.password} onChange={e => setEditForm({ ...editForm, password: e.target.value })} />

            <label style={labelStyle}>Role</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              {['student', 'leader', 'teacher'].map(r => <button key={r} onClick={() => setEditForm({ ...editForm, role: r })} style={{ flex: 1, padding: '10px', borderRadius: '10px', background: editForm.role === r ? 'rgba(233,69,96,0.1)' : 'rgba(255,255,255,0.03)', color: editForm.role === r ? '#e94560' : 'var(--text-muted)', border: `1px solid ${editForm.role === r ? 'rgba(233,69,96,0.2)' : 'rgba(255,255,255,0.06)'}`, cursor: 'pointer', fontWeight: 600, textTransform: 'capitalize', fontSize: '13px' }}>{r}</button>)}
            </div>

            <label style={labelStyle}>School</label>
            <select style={{ ...inputStyle, appearance: 'auto' }} value={editForm.school_id} onChange={e => setEditForm({ ...editForm, school_id: e.target.value ? parseInt(e.target.value) : '' })}>
              <option value="">Select school...</option>
              {schools.map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>{s.name}</option>)}
            </select>

            <label style={labelStyle}>Grade & Stream</label>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <select style={{ ...inputStyle, flex: 1, appearance: 'auto' }} value={editForm.grade} onChange={e => setEditForm({ ...editForm, grade: e.target.value })}><option value="">Grade</option><option value="11">XI</option><option value="12">XII</option></select>
              <select style={{ ...inputStyle, flex: 1, appearance: 'auto' }} value={editForm.stream} onChange={e => setEditForm({ ...editForm, stream: e.target.value })}><option value="">Stream</option><option value="bio">Biology</option><option value="physical">Physical</option></select>
            </div>

            <label style={labelStyle}>Section</label>
            <select style={{ ...inputStyle, appearance: 'auto' }} value={editForm.section_id} onChange={e => setEditForm({ ...editForm, section_id: e.target.value ? parseInt(e.target.value) : '' })}>
              <option value="">Select section...</option>
              {sections.filter(s => (!editForm.school_id || s.school_id === editForm.school_id) && (!editForm.grade || s.grade === editForm.grade) && (!editForm.stream || s.stream === editForm.stream)).map(s => <option key={s.id} value={s.id} style={{ background: '#1a1a2e' }}>Grade {s.grade} — {s.name} ({s.stream})</option>)}
            </select>

            <div style={{ display: 'flex', gap: '12px', marginTop: '8px', paddingTop: '16px', borderTop: '1px solid var(--card-border)' }}>
              <button onClick={() => { setEditModal(false); setEditingUser(null) }} style={{ flex: 1, padding: '12px', borderRadius: '10px', background: 'transparent', border: '1px solid var(--card-border)', color: 'var(--text-secondary)', fontSize: '14px', fontWeight: 600, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleSaveEdit} disabled={editLoading} style={{ flex: 2, padding: '12px', borderRadius: '10px', background: editLoading ? 'var(--card-border)' : 'var(--gradient-accent)', border: 'none', color: '#fff', fontSize: '14px', fontWeight: 700, cursor: editLoading ? 'not-allowed' : 'pointer', opacity: editLoading ? 0.6 : 1 }}>{editLoading ? 'Saving...' : 'Save Changes →'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
