'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function BorrowingsPage() {
  const [rows, setRows] = useState([])
  const [students, setStudents] = useState([])
  const [books, setBooks] = useState([])
  const [form, setForm] = useState({ student_id: '', book_id: '', due_date: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function loadData() {
    fetch('/api/borrowings').then(r => r.json()).then(setRows)
    fetch('/api/students').then(r => r.json()).then(setStudents)
    fetch('/api/books?available=true').then(r => r.json()).then(setBooks)
  }

  useEffect(() => { loadData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/borrowings', {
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

    setForm({ student_id: '', book_id: '', due_date: '' })
    loadData()
    setLoading(false)
  }

  async function handleReturn(id) {
    if (!confirm('Mark this asset as returned?')) return
    await fetch(`/api/borrowings/${id}/return`, { method: 'PATCH' })
    loadData()
  }

  return (
    <Layout>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 20px' }}>📦 Book Borrowings</h1>

      {/* Add form */}
      <div style={card}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 14px' }}>Issue Book Operations</h2>
        {error && <p style={errStyle}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={lbl}>Student *</label>
            <select style={{ ...inp, width: 200 }} required value={form.student_id} onChange={e => setForm(f => ({ ...f, student_id: e.target.value }))}>
              <option value="">Select Borrower</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.first_name} {s.last_name} ({s.student_id})</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Book *</label>
            <select style={{ ...inp, width: 220 }} required value={form.book_id} onChange={e => setForm(f => ({ ...f, book_id: e.target.value }))}>
              <option value="">Select Book Title</option>
              {books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.available_copies} available)</option>)}
            </select>
          </div>
          <div>
            <label style={lbl}>Due Date *</label>
            <input style={inp} type="datetime-local" required
              value={form.due_date} onChange={e => setForm(f => ({ ...f, due_date: e.target.value }))} />
          </div>
          <button type="submit" disabled={loading} style={addBtn}>
            {loading ? 'Processing…' : 'Issue Book'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div style={card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc' }}>
              {['Student', 'Book Title', 'Borrowed At', 'Due Date', 'Status', 'Action'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={td}><strong>{r.student_name}</strong></td>
                <td style={td}>{r.book_title}</td>
                <td style={td}>{new Date(r.borrowed_at).toLocaleDateString()}</td>
                <td style={td}>{new Date(r.due_date).toLocaleDateString()}</td>
                <td style={td}>
                  <span style={{ 
                    ...badge, 
                    background: r.status === 'returned' ? '#ecfdf5' : r.status === 'overdue' ? '#fef2f2' : '#eff6ff',
                    color: r.status === 'returned' ? '#047857' : r.status === 'overdue' ? '#b91c1c' : '#1d4ed8'
                  }}>{r.status}</span>
                </td>
                <td style={td}>
                  {!r.returned_at && (
                    <button onClick={() => handleReturn(r.id)} style={returnActionBtn}>Return</button>
                  )}
                  {r.returned_at && <span style={{ color: '#94a3b8', fontSize: 13 }}>Done ({new Date(r.returned_at).toLocaleDateString()})</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p style={{ color: '#94a3b8', padding: 16, margin: 0 }}>No logs recorded yet.</p>
        )}
      </div>
    </Layout>
  )
}

const returnActionBtn = { padding: '4px 10px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600 }

const card     = { background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 4px rgba(0,0,0,0.06)', marginBottom: 20 }
const lbl      = { display: 'block', marginBottom: 4, fontSize: 12, fontWeight: 600, color: '#374151' }
const inp      = { padding: '8px 12px', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: 14, width: 180 }
const addBtn   = { padding: '8px 18px', background: '#2563eb', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 14 }
const th       = { padding: '10px 16px', textAlign: 'left', fontSize: 12, color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '.4px' }
const td       = { padding: '12px 16px', fontSize: 14, color: '#1e293b' }
const badge    = { background: '#eff6ff', color: '#1d4ed8', padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700 }
const errStyle = { color: '#dc2626', fontSize: 13, margin: '0 0 10px', padding: '8px 12px', background: '#fef2f2', borderRadius: 6 }