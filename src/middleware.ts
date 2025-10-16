import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Security configuration
const SECURITY_CONFIG = {
  // Rate limiting configuration
  RATE_LIMIT: {
    requests: 100,
    windowMs: 15 * 60 * 1000, // 15 minutes
  },
  
  // Blocked user agents (bots, scrapers)
  BLOCKED_USER_AGENTS: [
    'bot',
    'crawler',
    'spider',
    'scraper',
    'curl',
    'wget',
  ],
  
  // Allowed origins for CORS - dynamically built
  ALLOWED_ORIGINS: (() => {
    const origins: string[] = [];
    const vercelUrl = process.env.VERCEL_URL;
    
    if (vercelUrl) {
      origins.push(`https://${vercelUrl}`);
    }
    
    if (process.env.NODE_ENV === 'development') {
      origins.push('http://localhost:3000', 'http://127.0.0.1:3000', 'https://localhost:3000');
    }
    
    return origins;
  })(),
};

// Note: In-memory rate limiting is disabled for Vercel serverless functions
// Each function invocation has its own memory space, so in-memory stores don't persist
// For production rate limiting on Vercel, use:
// - Vercel Edge Config
// - Upstash Redis
// - Vercel KV
// - Third-party rate limiting services (e.g., Arcjet, Unkey)

function isRateLimited(): boolean {
  // Rate limiting disabled in serverless environment
  // Implement with external store for production
  return false;
}

function isBlockedUserAgent(userAgent: string): boolean {
  const lowerUserAgent = userAgent.toLowerCase();
  return SECURITY_CONFIG.BLOCKED_USER_AGENTS.some(blocked => 
    lowerUserAgent.includes(blocked)
  );
}

function validateOrigin(origin: string | null): boolean {
  if (!origin) return true; // Allow requests without origin header
  return SECURITY_CONFIG.ALLOWED_ORIGINS.includes(origin);
}

function sanitizeInput(input: string): string {
  // Basic input sanitization to prevent XSS
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  // Get user agent
  const userAgent = request.headers.get('user-agent') || '';
  
  // Get origin
  const origin = request.headers.get('origin');
  
  // 1. Rate limiting protection
  // Note: Rate limiting is disabled for serverless - implement with external store
  if (isRateLimited()) {
    return new Response('Too Many Requests', {
      status: 429,
      headers: {
        'Retry-After': '900', // 15 minutes
        'X-RateLimit-Limit': SECURITY_CONFIG.RATE_LIMIT.requests.toString(),
        'X-RateLimit-Remaining': '0',
      },
    });
  }
  
  // 2. Block malicious user agents
  if (isBlockedUserAgent(userAgent)) {
    return new Response('Forbidden', { status: 403 });
  }
  
  // 3. CORS validation
  if (!validateOrigin(origin)) {
    return new Response('Origin not allowed', { status: 403 });
  }
  
  // 4. Method validation - only allow safe HTTP methods
  const allowedMethods = ['GET', 'HEAD', 'POST', 'OPTIONS'];
  if (!allowedMethods.includes(request.method)) {
    return new Response('Method not allowed', { status: 405 });
  }
  
  // 5. Path traversal protection
  const pathname = request.nextUrl.pathname;
  if (pathname.includes('..') || pathname.includes('//')) {
    return new Response('Invalid path', { status: 400 });
  }
  
  // 6. Query parameter sanitization
  const url = request.nextUrl.clone();
  let hasChanges = false;
  
  url.searchParams.forEach((value, key) => {
    const sanitized = sanitizeInput(value);
    if (sanitized !== value) {
      url.searchParams.set(key, sanitized);
      hasChanges = true;
    }
  });
  
  if (hasChanges) {
    return NextResponse.redirect(url);
  }
  
  // 7. Add security headers to response
  response.headers.set('X-Request-ID', crypto.randomUUID());
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // 8. Set CORS headers for API routes
  if (pathname.startsWith('/api/')) {
    response.headers.set('Access-Control-Allow-Origin', origin || '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    response.headers.set('Access-Control-Max-Age', '86400');
  }
  
  // 9. Log security events (in production, use proper logging service)
  // Note: Console logging disabled in production for Vercel
  // Use Vercel Analytics, Sentry, or other logging services instead
  
  return response;
}

// Configure which paths the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)',
  ],
}
