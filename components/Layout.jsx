'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const NAV = [
  { href: '/',            label: '📊 Dashboard' },
  { href: '/departments', label: '🏢 Departments' },
  { href: '/faculty',     label: '👨‍🏫 Faculty' },
  { href: '/courses',     label: '🎓 Courses' },
  { href: '/students',    label: '🎒 Students' },
  { href: '/books',       label: '📚 Books' },
  { href: '/borrowings',  label: '🔖 Borrowings' },
]

export default function Layout({ children }) {
  const pathname = usePathname()
  const router   = useRouter()
  const [user, setUser] = useState(null)

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setUser(d.user) })
  }, [])

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
    router.refresh()
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 230, background: '#1e293b', color: '#fff',
        display: 'flex', flexDirection: 'column', flexShrink: 0,
      }}>
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid #334155' }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>🎓 UniSys</div>
          <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>University Management</div>
        </div>

        <nav style={{ flex: 1, padding: '12px 0' }}>
          {NAV.map(({ href, label }) => {
            const active = href === '/' ? pathname === '/' : pathname.startsWith(href)
            return (
              <Link key={href} href={href} style={{
                display: 'block',
                padding: '10px 20px',
                textDecoration: 'none',
                fontSize: 14,
                color:      active ? '#93c5fd' : '#94a3b8',
                background: active ? 'rgba(59,130,246,0.15)' : 'transparent',
                borderLeft: active ? '3px solid #3b82f6' : '3px solid transparent',
              }}>
                {label}
              </Link>
            )
          })}
        </nav>

        {user && (
          <div style={{ padding: 16, borderTop: '1px solid #334155' }}>
            <div style={{ fontSize: 13, color: '#e2e8f0', fontWeight: 600 }}>{user.name}</div>
            <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{user.email}</div>
            <div style={{ fontSize: 11, color: '#60a5fa', marginTop: 2 }}>Role: {user.role}</div>
            <button onClick={logout} style={{
              marginTop: 10, width: '100%', padding: '6px 0',
              background: '#dc2626', color: '#fff', border: 'none',
              borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
            }}>
              Sign Out
            </button>
          </div>
        )}
      </aside>

      {/* ── Main content ── */}
      <main style={{ flex: 1, padding: 32, overflowY: 'auto' }}>
        {children}
      </main>

    </div>
  )
}