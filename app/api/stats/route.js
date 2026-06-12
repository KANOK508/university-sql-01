import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [[d], [f], [s], [c], [e], [b], [br]] = await Promise.all([
    pool.query('SELECT COUNT(*) AS n FROM departments'),
    pool.query('SELECT COUNT(*) AS n FROM faculty'),
    pool.query('SELECT COUNT(*) AS n FROM students'),
    pool.query('SELECT COUNT(*) AS n FROM courses'),
    pool.query('SELECT COUNT(*) AS n FROM enrollments'),
    pool.query('SELECT COUNT(*) AS n FROM books'),
    pool.query('SELECT COUNT(*) AS n FROM borrowings WHERE returned_at IS NULL'),
  ])

  return NextResponse.json({
    total_departments:  d[0].n,
    total_faculty:      f[0].n,
    total_students:     s[0].n,
    total_courses:      c[0].n,
    active_enrollments: e[0].n,
    total_books:        b[0].n,
    active_borrowings:  br[0].n,
  })
}