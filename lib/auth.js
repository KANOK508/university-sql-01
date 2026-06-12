import jwt from 'jsonwebtoken'        // The core third-party library handling token operations
import { cookies } from 'next/headers' // Next.js server utility to access browser cookies safely

// The secret key used to lock and unlock your tokens. 
// It MUST be kept safe in your env file; the string is a fallback for local development.
const SECRET = process.env.JWT_SECRET || 'fallback-secret'

/**
 * 1. signToken(payload)
 * WHAT IT IS: A custom utility to generate new security badges.
 * HOW IT WORKS: It takes a user data object (payload), scrambles it with the secret key, 
 * and generates an encrypted token string that automatically expires in 7 days ('7d').
 */
export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

/**
 * 2. verifyToken(token)
 * WHAT IT IS: A custom checker to read and validate incoming tokens.
 * HOW IT WORKS: It decodes the token with the secret key. If the token is valid and unexpired, 
 * it returns the user's data payload. If it has been modified or expired, it triggers an error, 
 * catches it, and safely returns 'null'.
 */
export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null // Return null instead of crashing the server if verification fails
  }
}

/**
 * 3. getUser()
 * WHAT IT IS: A Next.js server-side state extractor.
 * HOW IT WORKS: It automatically reaches into the browser's cookie storage, looks for a cookie 
 * named 'token', and uses your verifyToken helper to instantly return the logged-in user object 
 * directly to your API routes.
 */
export function getUser() {
  const cookieStore = cookies()
  const token = cookieStore.get('token')?.value // Optional chaining (?.) avoids crashing if no cookies exist
  if (!token) return null // If there is no token cookie, no user is logged in
  return verifyToken(token) // Verify and decode the token found in the cookie
}

/**
 * 4. requireAuth(user)
 * WHAT IT IS: A basic route barrier or gatekeeper.
 * HOW IT WORKS: You pass it a user object. If that object is empty/null, it stops the request 
 * by returning a structured error message object and an HTTP 401 Unauthorized status code.
 */
export function requireAuth(user) {
  if (!user) return { error: 'Please log in first', status: 401 }
  return null // Returns null if authenticated, meaning "no issues found, continue"
}

/**
 * 5. requireRole(user, roles)
 * WHAT IT IS: A role-based access controller (RBAC).
 * HOW IT WORKS: It first checks if the user is logged in using requireAuth. If they are, 
 * it looks at the roles array you provided (e.g., ['admin']) and checks if the user's role matches. 
 * If their role is not allowed, it blocks them with an HTTP 403 Forbidden status code.
 */
export function requireRole(user, roles) {
  // Step A: Make sure they are logged in first
  const authErr = requireAuth(user)
  if (authErr) return authErr

  // Step B: Check if the user's role exists inside the array of allowed roles
  // .includes() returns false if the user's role is not found in the list
  if (!roles.includes(user.role))
    return { error: `You need ${roles.join(' or ')} role for this`, status: 403 }
    
  return null // Returns null if the user has a valid role, granting access to the route
}