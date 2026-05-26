'use client'
import { useState, useEffect } from 'react'
import { api } from '@/utils/api'

export default function UploadHistory() {
  const [uploads, setUploads] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  const load = async () => {
    try { const d = await api.getUploadHistory(); setUploads(d) }
    catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  const subjectColors = { physics: '#60a5fa', chemistry: '#c084fc', biology: '#4ade80', mathematics: '#f5a623' }
  const statusConfig = { completed: { color: '#00d4aa', label: '✅ Completed' }, pending: { color: '#f5a623', label: '⏳ Pending' }, processing: { color: '#3b82f6', label: '⚙️ Processing' }, failed: { color: '#ff4757', label: '❌ Failed' } }

  if (loading) return <div style={{ textAlign: 'center', padding: '40px' }}><div className="spinner" style={{ margin: '0 auto' }} /></div>

  if (uploads.length === 0) return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
      <div style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
      <p>No uploads yet. Upload your first class notes above!</p>
    </div>
  )

  return (
    <div>
      <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 600, marginBottom: '16px' }}>Upload History</h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {uploads.map((u, i) => {
          const sc = subjectColors[u.subject] || '#60a5fa'
          const st = statusConfig[u.status] || statusConfig.pending
          return (
            <div key={u.id} style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', animation: `slideInUp 0.3s ease forwards`, animationDelay: `${i * 0.05}s`, animationFillMode: 'both' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '200px' }}>
                <div style={{ padding: '4px 10px', borderRadius: '999px', background: `${sc}12`, color: sc, fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${sc}25` }}>{u.subject}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{u.chapter_name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{u.upload_date}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', color: 'var(--text-secondary)' }}>{u.questions_count} Q's</span>
                <span style={{ fontSize: '12px', color: st.color }}>{st.label}</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
