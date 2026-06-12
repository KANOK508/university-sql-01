// Marks this file as a Client Component in Next.js 13+ App Router.
// This is required because we are using interactive React hooks (useState) and event listeners (onSubmit).
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation' // Next.js specific router for programmatic navigation
import Link from 'next/link'

export default function RegisterPage() {
  // Initialize the Next.js router instance to redirect the user after a successful registration
  const router = useRouter()

  // STATE MANAGEMENT
  // 1. form: Holds the user input data. Default role is set to 'viewer'.
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'viewer' })
  // 2. error: Stores any error messages returned from the API (e.g., "Email already exists").
  const [error, setError] = useState('')
  // 3. loading: Tracks the submission state to disable the button and prevent duplicate submissions.
  const [loading, setLoading] = useState(false)

  /**
   * Helper function to update a single field in the form state.
   * It takes the existing form state (...prev) and overwrites only the specific [key] provided.
   */
  function update(key, value) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  /**
   * Handles the form submission event.
   * It prevents the default page reload, calls the internal Next.js API, and handles the response.
   */
  async function handleSubmit(e) {
    // Prevent the browser from refreshing the page on form submit
    e.preventDefault()
    
    // Set UI to loading state and clear any previous error messages before making the request
    setLoading(true)
    setError('')

    // Make a POST request to our internal Next.js API route

    //-----    the await function do a  request and the response is stored in the res variable    -----//
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }, // Tell the server we are sending JSON data
      body: JSON.stringify(form), // Convert our form state object into a JSON string
    })
    
    // Parse the JSON response from the server
    const data = await res.json()

    // ERROR HANDLING
    // If the response status is not OK (e.g., 400 Bad Request or 500 Internal Server Error)
    if (!res.ok) {
      setError(data.error) // Display the error message from the API
      setLoading(false)    // Turn off the loading state so the user can try again
      return               // Exit the function early
    }

    // SUCCESS HANDLING
    // If registration is successful, redirect the user to the homepage ('/')
    router.push('/')
    // Force a hard refresh of the current route to update any server components (like a navbar showing the logged-in user)
    router.refresh()
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      minHeight: '100vh', background: '#f1f5f9',
    }}>
      <div style={{
        background: '#fff', padding: 40, borderRadius: 16,
        boxShadow: '0 4px 32px rgba(0,0,0,0.08)', width: 400,
      }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, margin: '0 0 24px' }}>Create Account</h1>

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
          <label style={lbl}>Full Name</label>
          <input style={inp} type="text" required placeholder="John Smith"
            value={form.name} onChange={e => update('name', e.target.value)} />

          <label style={lbl}>Email</label>
          <input style={inp} type="email" required placeholder="john@university.edu"
            value={form.email} onChange={e => update('email', e.target.value)} />

          <label style={lbl}>Password (min 6 characters)</label>
          <input style={inp} type="password" required placeholder="••••••••"
            value={form.password} onChange={e => update('password', e.target.value)} />

          <label style={lbl}>Role</label>
          <select style={inp} value={form.role} onChange={e => update('role', e.target.value)}>
            <option value="viewer">Viewer — can only read data</option>
            <option value="staff">Staff — can add and edit records</option>
            <option value="admin">Admin — full access</option>
          </select>

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: 11,
            background: loading ? '#86efac' : '#16a34a',
            color: '#fff', border: 'none', borderRadius: 8,
            fontSize: 15, fontWeight: 600, cursor: 'pointer',
          }}>
            {loading ? 'Creating…' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 13, color: '#64748b' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: '#2563eb', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const lbl = { display: 'block', marginBottom: 5, fontSize: 13, fontWeight: 600, color: '#374151' }
const inp = {
  width: '100%', padding: '9px 12px', marginBottom: 14,
  border: '1px solid #d1d5db', borderRadius: 8,
  fontSize: 14, boxSizing: 'border-box',
}