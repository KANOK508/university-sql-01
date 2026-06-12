// Tells Next.js that this component runs entirely on the client-side (browser).
// Required because we use React hooks (useState, useRouter) and DOM events (onSubmit).
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation' // Hook used for programmatic redirection in the App Router
import Link from 'next/link'

export default function LoginPage() {
  // Initialize the router instance to handle navigation after a successful login
  const router = useRouter()

  // STATE MANAGEMENT
  // Separate state hooks for inputs to simplify tracking value bindings directly
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [error,    setError]    = useState('') // Stores response messages from failing API calls
  const [loading,  setLoading]  = useState(false) // Flags request duration to block repetitive network attempts

  /**
   * Dispatches credentials asynchronously to the backend verification gateway.
   */
  async function handleSubmit(e) {
    // Stop the default browser action from triggering a hard page refresh
    e.preventDefault()
    
    // Toggle loading states and flush out leftover errors from previous attempts
    setLoading(true)
    setError('')

    // Fire a network request to our local API route config
    const res = await fetch('/api/auth/login', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ email, password }), // Send inputs packed together as a JSON payload
    })

    const data = await res.json()

    // IF LOGIN FAILS
    if (!res.ok) {
      setError(data.error) // Extract backend error message (e.g., "Invalid email or password")
      setLoading(false)    // Reactivate input actions and buttons
      return               // Break early execution
    }

    // IF LOGIN SUCCEEDS
    router.push('/')     // Send authenticated users directly to the root dashboard route
    router.refresh()    // Synchronize and re-render server layouts (updating user profile contexts)
  }

  return (
    // Centered Layout wrapper expanding full-viewport dimensions
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#f1f5f9',
    }}>
      
      {/* Central Login Card Container */}
      <div style={{
        background: '#fff', padding: 40, borderRadius: 16,
        boxShadow: '0 4px 32px rgba(0,0,0,0.08)', width: 380,
      }}>
        
        {/* Branding Headers */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 48 }}>🎓</div>
          <h1 style={{ fontSize: 22, fontWeight: 700, margin: '8px 0 4px' }}>UniSys Login</h1>
          <p style={{ color: '#64748b', fontSize: 13, margin: 0 }}>
            University Management System
          </p>
        </div>

        {/* Conditional Error Panel: Only injects into DOM if error string is present */}
        {error && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fecaca',
            color: '#dc2626', padding: '10px 14px',
            borderRadius: 8, marginBottom: 16, fontSize: 13,
          }}>
            {error}
          </div>
        )}

        {/* Input Forms */}
        <form onSubmit={handleSubmit}>
          {/* Email Input Field */}
          <label style={lbl}>Email</label>
          <input
            style={inp} type="email" required
            placeholder="admin@university.edu"
            value={email} onChange={e => setEmail(e.target.value)} // Binds input updates directly to state
          />

          {/* Password Input Field */}
          <label style={lbl}>Password</label>
          <input
            style={inp} type="password" required
            placeholder="••••••••"
            value={password} onChange={e => setPassword(e.target.value)} // Binds password updates directly to state
          />

          {/* Dynamic Submit Trigger Button */}
          <button type="submit" disabled={loading} style={{
            width: '100%', padding: 11,
            // Visually mutes color styles dynamically while active transactions process
            background: loading ? '#93c5fd' : '#2563eb',
            color: '#fff', border: 'none', borderRadius: 8,
            fontSize: 15, fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer', // Adapts cursor pointer style dynamically
          }}>
            {loading ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        {/* Footer Navigation Helpers */}
        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748b' }}>
          No account?{' '}
          <Link href="/register" style={{ color: '#2563eb', fontWeight: 600 }}>Register</Link>
        </p>
        
        {/* Sandbox Dev Credentials Notice */}
        <p style={{ textAlign: 'center', fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
          Default: admin@university.edu / admin123
        </p>
      </div>
    </div>
  )
}

// STYLING SPECIFICATION VARIABLES (JavaScript CSS Objects passed into components via style property)
const lbl = { display: 'block', marginBottom: 5, fontSize: 13, fontWeight: 600, color: '#374151' }
const inp = {
  width: '100%', padding: '9px 12px', marginBottom: 14,
  border: '1px solid #d1d5db', borderRadius: 8,
  fontSize: 14, boxSizing: 'border-box', outline: 'none',
}