import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import pool from '@/lib/db'
import { signToken } from '@/lib/auth'
import { cookies } from 'next/headers'

export async function POST(request) {
  const { name, email, password, role } = await request.json()

  if (!name || !email || !password) {
    return NextResponse.json({ error: 'Name, email and password are required' }, { status: 400 })
  }
  if (password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
  }

  const [existing] = await pool.query(
    'SELECT id FROM users WHERE email = ?',
    [email.toLowerCase()]
  )
  if (existing.length > 0) {
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
  }

  const hashed = await bcrypt.hash(password, 10)
  const safeRole = ['admin', 'staff', 'viewer'].includes(role) ? role : 'viewer'

  const [result] = await pool.query(
    'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
    [name, email.toLowerCase().trim(), hashed, safeRole]
  )

  const token = signToken({
    id: result.insertId,
    name,
    email: email.toLowerCase(),
    role: safeRole
  })

  cookies().set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7,
    path: '/',
  })

  return NextResponse.json({
    user: { id: result.insertId, name, email: email.toLowerCase(), role: safeRole }
  }, { status: 201 })
}