import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth, requireRole } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [rows] = await pool.query(`
    SELECT br.*,
      s.first_name, s.last_name, s.student_id AS student_number,
      b.title AS book_title, b.isbn
    FROM borrowings br
    JOIN students s ON br.student_id = s.id
    JOIN books b    ON br.book_id = b.id
    ORDER BY br.borrowed_at DESC
  `)
  return NextResponse.json(rows)
}

export async function POST(request) {
  const user = getUser()
  const err = requireRole(user, ['admin', 'staff'])
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const { student_id, book_id, due_date } = await request.json()

  if (!student_id || !book_id || !due_date) {
    return NextResponse.json({ error: 'student_id, book_id and due_date are required' }, { status: 400 })
  }

  const [books] = await pool.query('SELECT * FROM books WHERE id = ?', [book_id])
  if (!books[0]) return NextResponse.json({ error: 'Book not found' }, { status: 404 })
  if (books[0].available_copies <= 0) {
    return NextResponse.json({ error: 'No copies available' }, { status: 409 })
  }

  const [result] = await pool.query(
    'INSERT INTO borrowings (student_id, book_id, due_date) VALUES (?, ?, ?)',
    [student_id, book_id, due_date]
  )
  await pool.query(
    'UPDATE books SET available_copies = available_copies - 1 WHERE id = ?',
    [book_id]
  )

  const [rows] = await pool.query(`
    SELECT br.*, s.first_name, s.last_name, b.title AS book_title
    FROM borrowings br
    JOIN students s ON br.student_id = s.id
    JOIN books b ON br.book_id = b.id
    WHERE br.id = ?
  `, [result.insertId])

  return NextResponse.json(rows[0], { status: 201 })
}