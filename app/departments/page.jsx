'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function DepartmentsPage() {
  const [rows,    setRows]    = useState([])
  const [form,    setForm]    = useState({ name: '', code: '', description: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)

  function loadData() {
    fetch('/api/departments').then(r => r.json()).then(setRows)
  }

  useEffect(() => { loadData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/departments', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(form),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error)
      setLoading(false)
      return
    }

    setForm({ name: '', code: '', description: '' })
    loadData()
    setLoading(false)
  }

  return (
    <Layout>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 20px' }}>🏢 Departments</h1>

      {/* Add form */}
      <div style={card}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 14px' }}>Add Department</h2>
        {error && <p style={errStyle}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={lbl}>Name *</label>
            <input style={inp} required placeholder="Computer Science"
              value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Code *</label>
            <input style={{ ...inp, width: 80 }} required placeholder="CS"
              value={form.code}
              onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
          </div>
          <div>
            <label style={lbl}>Description</label>
            <input style={{ ...inp, width: 220 }} placeholder="Optional description"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
          </div>
          <button type="submit" disabled={loading} style={addBtn}>
            {loading ? 'Adding…' : '+ Add'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div style={card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Name', 'Code', 'Description', 'Created'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={td}><strong>{r.name}</strong></td>
                <td style={td}><span style={badge}>{r.code}</span></td>
                <td style={td}>{r.description || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                <td style={td}>{new Date(r.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p style={{ color: '#94a3b8', padding: 16, margin: 0 }}>No departments yet.</p>
        )}
      </div>
    </Layout>
  )
}

const card     = { background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: 20 }
const lbl      = { display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 600, color: '#374151' }
const inp      = { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: 180 }
const addBtn   = { padding: '8px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 }
const th       = { padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px' }
const td       = { padding: '12px 16px', fontSize: 14, color: '#1e293b' }
const badge    = { background: '#eff6ff', color: '#1d4ed8', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }
const errStyle = { color: '#dc2626', fontSize: 13, margin: '0 0 10px', padding: '8px 12px', background: '#fef2f2', borderRadius: 6 }