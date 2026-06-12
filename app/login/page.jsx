'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function LoginPage() {
  const router = useRouter()
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const res = await fetch('/api/auth/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password }),
    })

    const data = await res.json()

    if (!res.ok) {
      setError(data.error)
      setLoading(false)
      return
    }

    router.push('/')
    router.refresh()
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#f1f5f9',
    }}>
      <div style={{
        background: '#fff', padding: 40, borderRadius: 16,
        boxShadow: '0 4px 32px rgba(0,0,0,0.08)', width: 380,
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 48 }}>🎓</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: '8px 0 4px' }}>UniSys Login</h1>
          <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>
            University Management System
          </p>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fecaca',
            color: '#dc2626', padding: '10px 14px',
            borderRadius: 8, marginBottom: 16, fontSize: 13,
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label style={lbl}>Email</label>
          <input
            style={inp} type="email" required
            placeholder="admin@university.edu"
            value={email} onChange={e => setEmail(e.target.value)}
          />

          <label style={lbl}>Password</label>
          <input
            style={inp} type="password" required
            placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)}
          />

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: 11,
            background: loading ? '#93c5fd' : '#2563eb',
            color: '#fff', border: 'none', borderRadius: 8,
            fontSize: 15, fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748b' }}>
          No account?{' '}
          <Link href="/register" style={{ color: '#2563eb', fontWeight: 600 }}>Register</Link>
        </p>
        <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
          Default: admin@university.edu / admin123
        </p>
      </div>
    </div>
  )
}

const lbl = { display: 'block', marginBottom: 5, fontSize: 13, fontWeight: 600, color: '#374151' }
const inp = {
  width: '100%', padding: '9px 12px', marginBottom: 14,
  border: '1px solid #d1d5db', borderRadius: 8,
  fontSize: 14, boxSizing: 'border-box', outline: 'none',
}