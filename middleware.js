import { NextResponse } from 'next/server' // Next.js utility used to redirect or forward requests

// An array containing frontend routes that anyone can visit without logging in
const PUBLIC_PATHS = ['/login', '/register']

export function middleware(request) {
  // Extract the specific pathname (e.g., '/departments' or '/login') from the Next.js URL object
  const { pathname } = request.nextUrl

  // BYPASS RULE: If the user is trying to access a public page OR any backend API route,
  // let them pass through immediately without checking for a login token.
  if (PUBLIC_PATHS.includes(pathname) || pathname.startsWith('/api')) {
    return NextResponse.next() // "Next" tells Next.js to continue to the requested page safely
  }

  // COOKIE CHECK: Look into the incoming request cookies and grab the one named 'token'
  // The '?.' (optional chaining) ensures our code doesn't crash if no cookies exist at all
  const token = request.cookies.get('token')?.value

  // PROTECTION RULE: If there is no token cookie, it means the user is not logged in
  if (!token) {
    // Forcefully redirect the unauthenticated user back to the '/login' page.
    // We pass request.url as the base so Next.js knows the absolute domain layout of your site.
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // If a token exists, they are authenticated! Allow them into the dashboard pages.
  return NextResponse.next()
}

// PERFORMANCE CONFIGURATION
export const config = {
  // This matcher uses a negative lookahead regex to prevent the middleware 
  // from running on static assets, images, and design files, keeping your site fast.
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}


