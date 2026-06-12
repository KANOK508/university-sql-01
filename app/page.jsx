'use client'

import { useEffect, useState } from 'react'
import Layout from '@/components/Layout'

const CARDS = [
  { key: 'total_students',     label: 'Students',     emoji: '🎒', color: '#3b82f6' },
  { key: 'total_faculty',      label: 'Faculty',      emoji: '👨‍🏫', color: '#8b5cf6' },
  { key: 'total_courses',      label: 'Courses',      emoji: '🎓', color: '#f59e0b' },
  { key: 'total_books',        label: 'Books',        emoji: '📚', color: '#10b981' },
  { key: 'active_enrollments', label: 'Enrollments',  emoji: '✅', color: '#ef4444' },
  { key: 'active_borrowings',  label: 'Borrowings',   emoji: '🔖', color: '#ec4899' },
  { key: 'total_departments',  label: 'Departments',  emoji: '🏢', color: '#06b6d4' },
]

export default function DashboardPage() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(setStats)
      .catch(console.error)
  }, [])

  return (
    <Layout>
      <h1 style={{ fontSize: 28, fontWeight: 700, margin: '0 0 6px' }}>Dashboard</h1>
      <p style={{ color: '#64748b', fontSize: 15, margin: '0 0 28px' }}>
        Welcome to UniSys — University Management System
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(155px, 1fr))',
        gap: 16,
      }}>
        {CARDS.map(c => (
          <div key={c.key} style={{
            background: '#fff', borderRadius: 14, padding: '20px 20px 16px',
            boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
            borderTop: `4px solid ${c.color}`,
          }}>
            <div style={{ fontSize: 32 }}>{c.emoji}</div>
            <div style={{
              fontSize: 34, fontWeight: 800,
              color: c.color, lineHeight: 1, marginTop: 8,
            }}>
              {stats ? stats[c.key].toLocaleString() : '—'}
            </div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 6, fontWeight: 500 }}>
              {c.label}
            </div>
          </div>
        ))}
      </div>
    </Layout>
  )
}