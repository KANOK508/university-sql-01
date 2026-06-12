import { NextResponse } from 'next/server' // Next.js standard object for sending HTTP responses
import bcrypt from 'bcryptjs'              // Library used to securely compare hashed passwords
import pool from '@/lib/db'                // Your MySQL database connection pool
import { signToken } from '@/lib/auth'     // Your custom helper to generate a JSON Web Token (JWT)
import { cookies } from 'next/headers'     // Next.js utility to securely read/write cookies on the server

export async function POST(request) {
  // 1. Extract the credentials sent from the frontend login form
  const { email, password } = await request.json()

  // 2. Validate that the user actually provided both fields before querying the database
  if (!email || !password) {
    // Return a 400 Bad Request status if anything is missing
    return NextResponse.json({ error: 'Email and password required' }, { status: 400 })
  }

  // 3. Search the database for the user
  // We use email.toLowerCase().trim() to ensure case-insensitivity and remove accidental spaces
  const [rows] = await pool.query(
    'SELECT id, name, email, password, role FROM users WHERE email = ?',
    [email.toLowerCase().trim()]
  )
//--- if this email exist --- that value store on the [rows] variable and if not exist the [rows] variable will be empty array ---//
  //--if have this email in database but password is wrong it will return the same error message as if the email doesn't exist. This is a security best practice to prevent attackers from enumerating valid emails. --//

  // 4. Check if a user with that email actually exists in the database
  const user = rows[0]
  if (!user) {   // !user =  user is undefined, which means no user was found with that email or user is null or empty.. 
    // Return 401 Unauthorized. 
    // Security note: We use a generic error message ("Invalid email or password") so attackers can't guess which emails are registered.
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }

  // 5. Verify the password
  // bcrypt.compare securely hashes the plain text 'password' and compares it to the hashed password stored in the DB
  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 })
  }

  // 6. Generate the JSON Web Token (JWT)
  // We only include non-sensitive, identifying data in the token payload (NEVER the password)
  const token = signToken({ id: user.id, name: user.name, email: user.email, role: user.role })

  // 7. Store the JWT in a secure HTTP-Only cookie
  cookies().set('token', token, {
    httpOnly: true, // CRITICAL: Prevents JavaScript on the frontend from reading the cookie, protecting against XSS attacks.
    secure: process.env.NODE_ENV === 'production', // Requires HTTPS in production, but allows HTTP on localhost.
    sameSite: 'lax', // Protects against Cross-Site Request Forgery (CSRF) by controlling when cookies are sent with cross-site requests.
    maxAge: 60 * 60 * 24 * 7, // Cookie expiration time: 7 days (seconds * minutes * hours * days).
    path: '/', // The cookie is valid and will be sent across the entire website.
  })

  // 8. Send a successful response back to the frontend
  // We return the user data so the frontend can update its UI (e.g., showing the user's name in a navbar)
  return NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role }
  })
}