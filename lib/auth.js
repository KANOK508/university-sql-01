import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'

const SECRET = process.env.JWT_SECRET || 'fallback-secret'

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

export function getUser() {
  const cookieStore = cookies()
  const token = cookieStore.get('token')?.value
  if (!token) return null
  return verifyToken(token)
}

export function requireAuth(user) {
  if (!user) return { error: 'Please log in first', status: 401 }
  return null
}

export function requireRole(user, roles) {
  const authErr = requireAuth(user)
  if (authErr) return authErr
  if (!roles.includes(user.role))
    return { error: `You need ${roles.join(' or ')} role for this`, status: 403 }
  return null
}