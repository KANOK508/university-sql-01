import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth, requireRole } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [rows] = await pool.query(`
    SELECT f.*, d.name AS department_name, d.code AS department_code
    FROM faculty f
    LEFT JOIN departments d ON f.department_id = d.id
    ORDER BY f.last_name, f.first_name
  `)
  return NextResponse.json(rows)
}

export async function POST(request) {
  const user = getUser()
  const err = requireRole(user, ['admin', 'staff'])
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const { faculty_id, first_name, last_name, email, phone, department_id, title, specialization } = await request.json()

  if (!faculty_id || !first_name || !last_name || !email) {
    return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 })
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO faculty
        (faculty_id, first_name, last_name, email, phone, department_id, title, specialization)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [faculty_id, first_name, last_name, email.toLowerCase(), phone || null, department_id || null, title || null, specialization || null]
    )
    const [rows] = await pool.query(
      `SELECT f.*, d.name AS department_name, d.code AS department_code
       FROM faculty f LEFT JOIN departments d ON f.department_id = d.id
       WHERE f.id = ?`,
      [result.insertId]
    )
    return NextResponse.json(rows[0], { status: 201 })
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Faculty ID or email already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to create faculty' }, { status: 500 })
  }
}