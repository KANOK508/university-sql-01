import { NextResponse } from 'next/server'
import pool from '@/lib/db'
import { getUser, requireAuth, requireRole } from '@/lib/auth'

export async function GET() {
  const user = getUser()
  const err = requireAuth(user)
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const [rows] = await pool.query('SELECT * FROM books ORDER BY title')
  return NextResponse.json(rows)
}

export async function POST(request) {
  const user = getUser()
  const err = requireRole(user, ['admin', 'staff'])
  if (err) return NextResponse.json({ error: err.error }, { status: err.status })

  const { isbn, title, author, publisher, published_year, genre, total_copies } = await request.json()

  if (!isbn || !title || !author) {
    return NextResponse.json({ error: 'ISBN, title and author are required' }, { status: 400 })
  }

  const copies = parseInt(total_copies) || 1

  try {
    const [result] = await pool.query(
      `INSERT INTO books (isbn, title, author, publisher, published_year, genre, total_copies, available_copies)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [isbn, title, author, publisher || null, published_year || null, genre || null, copies, copies]
    )
    const [rows] = await pool.query('SELECT * FROM books WHERE id = ?', [result.insertId])
    return NextResponse.json(rows[0], { status: 201 })
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'ISBN already exists' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Failed to add book' }, { status: 500 })
  }
}