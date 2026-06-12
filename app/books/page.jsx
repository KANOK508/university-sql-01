'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

export default function BooksPage() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({ isbn: '', title: '', author: '', publisher: '', total_copies: 1 })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function loadData() {
    fetch('/api/books').then(r => r.json()).then(setRows)
  }

  useEffect(() => { loadData() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/books', {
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

    setForm({ isbn: '', title: '', author: '', publisher: '', total_copies: 1 })
    loadData()
    setLoading(false)
  }

  return (
    <Layout>
      <h1 style={{ fontSize: 24, fontWeight: 700, margin: '0 0 20px' }}>📖 Books Library</h1>

      {/* Add form */}
      <div style={card}>
        <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 14px' }}>Add New Book Asset</h2>
        {error && <p style={errStyle}>{error}</p>}
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div>
            <label style={lbl}>ISBN *</label>
            <input style={inp} required placeholder="978-0-13-..."
              value={form.isbn} onChange={e => setForm(f => ({ ...f, isbn: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Title *</label>
            <input style={{ ...inp, width: 200 }} required placeholder="Clean Code"
              value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Author *</label>
            <input style={inp} required placeholder="Robert C. Martin"
              value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Publisher</label>
            <input style={inp} placeholder="Prentice Hall"
              value={form.publisher} onChange={e => setForm(f => ({ ...f, publisher: e.target.value }))} />
          </div>
          <div>
            <label style={lbl}>Total Copies *</label>
            <input style={{ ...inp, width: 90 }} type="number" min="1" required
              value={form.total_copies} onChange={e => setForm(f => ({ ...f, total_copies: parseInt(e.target.value) }))} />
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
              {['ISBN', 'Title', 'Author', 'Publisher', 'Available / Total'].map(h => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                <td style={td}><span style={badge}>{r.isbn}</span></td>
                <td style={td}><strong>{r.title}</strong></td>
                <td style={td}>{r.author}</td>
                <td style={td}>{r.publisher || <span style={{ color: '#94a3b8' }}>—</span>}</td>
                <td style={td}>
                  <strong>{r.available_copies}</strong> / {r.total_copies}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p style={{ color: '#94a3b8', padding: 16, margin: 0 }}>No library books records yet.</p>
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