'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function CoursesPage() {
  const [rows, setRows] = useState([])
  const [departments, setDepartments] = useState([])
  const [faculty, setFaculty] = useState([])
  const [form, setForm] = useState({
    course_code: '',
    title: '',
    credits: 3,
    semester: 'Fall',
    academic_year: '2024-2025',
    department_id: '',
    faculty_id: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function loadData() {
    fetch('/api/courses').then(r => r.json()).then(setRows)
    fetch('/api/departments').then(r => r.json()).then(setDepartments)
    fetch('/api/faculty').then(r => r.json()).then(setFaculty)
  }

  useEffect(() => { loadData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/courses', {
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

    setForm({ course_code: '', title: '', credits: 3, semester: 'Fall', academic_year: '2024-2025', department_id: '', faculty_id: '' })
    loadData()
    setLoading(false)
  }

  return (
    <Layout>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 20px' }}>📚 Courses</h1>

      {/* Add form */}
      <div style={card}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 14px' }}>Add Course</h2>
        {error && <p style={errStyle}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={lbl}>Code *</label>
            <input style={{ ...inp, width: 100 }} required placeholder="CS101"
              value={form.course_code} onChange={e => setForm(f => ({ ...f, course_code: e.target.value.toUpperCase() }))} />
          </div>
          <div>
            <label style={lbl}>Title *</label>
            <input style={inp} required placeholder="Data Structures"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Credits *</label>
            <input style={{ ...inp, width: 70 }} type="number" required
              value={form.credits} onChange={e => setForm(f => ({ ...f, credits: parseInt(e.target.value) }))} />
          </div>
          <div>
            <label style={lbl}>Semester *</label>
            <select style={{ ...inp, width: 110 }} value={form.semester} onChange={e => setForm(f => ({ ...f, semester: e.target.value }))}>
              <option value="Fall">Fall</option>
              <option value="Spring">Spring</option>
              <option value="Summer">Summer</option>
            </select>
          </div>
          <div>
            <label style={lbl}>Academic Year *</label>
            <input style={{ ...inp, width: 120 }} required placeholder="2024-2025"
              value={form.academic_year} onChange={e => setForm(f => ({ ...f, academic_year: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Department</label>
            <select style={{ ...inp, width: 150 }} value={form.department_id} onChange={e => setForm(f => ({ ...f, department_id: e.target.value }))}>
              <option value="">Select Department</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Instructor</label>
            <select style={{ ...inp, width: 150 }} value={form.faculty_id} onChange={e => setForm(f => ({ ...f, faculty_id: e.target.value }))}>
              <option value="">Select Instructor</option>
              {faculty.map(f => <option key={f.id} value={f.id}>{f.first_name} {f.last_name}</option>)}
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
              {['Code', 'Title', 'Credits', 'Semester/Year', 'Department', 'Faculty', 'Enrolled'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={td}><span style={badge}>{r.course_code}</span></td>
                <td style={td}><strong>{r.title}</strong></td>
                <td style={td}>{r.credits}</td>
                <td style={td}>{r.semester} ({r.academic_year})</td>
                <td style={td}>{r.department_name || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                <td style={td}>{r.faculty_name || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                <td style={td}>{r.enrolled_count || 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p style={{ color: '#94a3b8', padding: 16, margin: 0 }}>No courses found.</p>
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
