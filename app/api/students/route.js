import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth, requireRole } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [rows] = await pool.query(`
    SELECT s.*, d.name AS department_name, d.code AS department_code
    FROM students s
    LEFT JOIN departments d ON s.department_id = d.id
    ORDER BY s.last_name, s.first_name
  `)
  return NextResponse.json(rows)
}

export async function POST(request) {
  const user = getUser()
  const err = requireRole(user, ['admin', 'staff'])
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const { student_id, first_name, last_name, email, phone, department_id, enrollment_year, status } = await request.json()

  if (!student_id || !first_name || !last_name || !email || !enrollment_year) {
    return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 })
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO students
        (student_id, first_name, last_name, email, phone, department_id, enrollment_year, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [student_id, first_name, last_name, email.toLowerCase(), phone || null, department_id || null, enrollment_year, status || 'active']
    )
    const [rows] = await pool.query(
      `SELECT s.*, d.name AS department_name, d.code AS department_code
       FROM students s LEFT JOIN departments d ON s.department_id = d.id
       WHERE s.id = ?`,
      [result.insertId]
    )
    return NextResponse.json(rows[0], { status: 201 })
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Student ID or email already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to create student' }, { status: 500 })
  }
}