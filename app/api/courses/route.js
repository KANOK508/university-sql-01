import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth, requireRole } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [rows] = await pool.query(`
    SELECT c.*,
      d.name  AS department_name,
      d.code  AS department_code,
      f.first_name AS faculty_first,
      f.last_name  AS faculty_last,
      (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS enrolled_count
    FROM courses c
    LEFT JOIN departments d ON c.department_id = d.id
    LEFT JOIN faculty f     ON c.faculty_id = f.id
    ORDER BY c.course_code
  `)
  return NextResponse.json(rows)
}

export async function POST(request) {
  const user = getUser()
  const err = requireRole(user, ['admin', 'staff'])
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const { course_code, title, description, credits, department_id, faculty_id, max_capacity, semester, academic_year } = await request.json()

  if (!course_code || !title || !semester || !academic_year) {
    return NextResponse.json({ error: 'Required fields are missing' }, { status: 400 })
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO courses
        (course_code, title, description, credits, department_id, faculty_id, max_capacity, semester, academic_year)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [course_code.toUpperCase(), title, description || null, credits || 3, department_id || null, faculty_id || null, max_capacity || 30, semester, academic_year]
    )
    const [rows] = await pool.query(
      `SELECT c.*, d.name AS department_name, f.first_name AS faculty_first, f.last_name AS faculty_last, 0 AS enrolled_count
       FROM courses c LEFT JOIN departments d ON c.department_id = d.id LEFT JOIN faculty f ON c.faculty_id = f.id
       WHERE c.id = ?`,
      [result.insertId]
    )
    return NextResponse.json(rows[0], { status: 201 })
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'Course code already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to create course' }, { status: 500 })
  }
}