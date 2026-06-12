'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function FacultyPage() {
  const [rows, setRows] = useState([])
  const [departments, setDepartments] = useState([])
  const [form, setForm] = useState({
    faculty_id: '',
    first_name: '',
    last_name: '',
    email: '',
    title: '',
    department_id: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function loadData() {
    fetch('/api/faculty').then(r => r.json()).then(setRows)
    fetch('/api/departments').then(r => r.json()).then(setDepartments)
  }

  useEffect(() => { loadData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/faculty', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    const data = await res.json()

    if (!res.ok) {
      setError(data.error)
      setLoading(false)
      return
    }

    setForm({ faculty_id: '', first_name: '', last_name: '', email: '', title: '', department_id: '' })
    loadData()
    setLoading(false)
  }

  return (
    <Layout>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 20px' }}>👨‍🏫 Faculty</h1>

      {/* Add form */}
      <div style={card}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 14px' }}>Add Faculty Member</h2>
        {error && <p style={errStyle}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={lbl}>Faculty ID *</label>
            <input style={inp} required placeholder="FAC001"
              value={form.faculty_id} onChange={e => setForm(f => ({ ...f, faculty_id: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>First Name *</label>
            <input style={inp} required placeholder="Alan"
              value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Last Name *</label>
            <input style={inp} required placeholder="Turing"
              value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Email *</label>
            <input style={inp} type="email" required placeholder="alan.t@uni.edu"
              value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Title</label>
            <input style={inp} placeholder="Professor / Lecturer"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Department</label>
            <select style={{ ...inp, width: 160 }}
              value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))}>
              <option value="">Select Department</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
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
              {['ID', 'Name', 'Email', 'Title', 'Department'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={td}><span style={badge}>{r.faculty_id}</span></td>
                <td style={td}><strong>{r.first_name} {r.last_name}</strong></td>
                <td style={td}>{r.email}</td>
                <td style={td}>{r.title || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                <td style={td}>{r.department_name || <span style={{ color: '#94a3b8' }}>—</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p style={{ color: '#94a3b8', padding: 16, margin: 0 }}>No faculty files found.</p>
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