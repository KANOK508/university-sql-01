import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth, requireRole } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [rows] = await pool.query('SELECT * FROM departments ORDER BY name')
  return NextResponse.json(rows)
}

export async function POST(request) {
  const user = getUser()
  const err = requireRole(user, ['admin', 'staff'])
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const { name, code, description } = await request.json()
  if (!name || !code) {
    return NextResponse.json({ error: 'Name and code are required' }, { status: 400 })
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO departments (name, code, description) VALUES (?, ?, ?)',
      [name.trim(), code.trim().toUpperCase(), description || null]
    )
    const [rows] = await pool.query('SELECT * FROM departments WHERE id = ?', [result.insertId])
    return NextResponse.json(rows[0], { status: 201 })
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Department code already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to create department' }, { status: 500 })
  }
}