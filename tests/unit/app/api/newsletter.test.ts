import { POST, GET, PUT, DELETE } from '@/app/api/newsletter/route'
import { NextRequest } from 'next/server'

// Mock NextResponse
jest.mock('next/server', () => ({
  NextRequest: jest.fn(),
  NextResponse: {
    json: jest.fn((body, init = {}) => ({
      status: init.status || 200,
      headers: new Map(Object.entries(init.headers || {})),
      json: () => Promise.resolve(body)
    }))
  }
}))

// Mock the security modules
jest.mock('@/lib/security', () => ({
  InputValidator: {
    sanitizeText: jest.fn((text) => text),
    validateEmail: jest.fn((email) => email.includes('@')),
  },
  SecurityLogger: {
    logSecurityEvent: jest.fn(),
    logSuspiciousActivity: jest.fn(),
  },
  SecurityUtils: {
    createRateLimiter: jest.fn(() => () => true),
  },
}))

jest.mock('@/lib/config', () => ({
  getSecurityConfig: jest.fn(() => ({
    RATE_LIMITING: {
      EMAIL: {
        windowMs: 3600000,
        max: 5,
      },
    },
    ACCESS_CONTROL: {
      ALLOWED_ORIGINS: ['http://localhost:3000'],
    },
  })),
}))

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => 'test-uuid-1234'),
  },
})

describe('/api/newsletter', () => {
  const createMockRequest = (options: {
    method?: string
    body?: any
    headers?: Record<string, string>
    ip?: string
  } = {}) => {
    const {
      method = 'POST',
      body = { email: 'test@example.com', source: 'website' },
      headers = { 'content-type': 'application/json' },
      ip = '127.0.0.1',
    } = options

    return {
      method,
      headers: {
        get: jest.fn((header) => headers[header.toLowerCase()] || null),
      },
      json: jest.fn().mockResolvedValue(body),
      ip,
    } as unknown as NextRequest
  }

  describe('POST /api/newsletter', () => {
    it('successfully subscribes valid email', async () => {
      const request = createMockRequest({
        body: { email: 'test@example.com', source: 'website' },
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.message).toBe('Successfully subscribed to newsletter')
      expect(data.requestId).toBe('test-uuid-1234')
    })

    it('rejects invalid content type', async () => {
      const request = createMockRequest({
        headers: { 'content-type': 'text/plain' },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid request')
    })

    it('rejects invalid email format', async () => {
      const request = createMockRequest({
        body: { email: 'invalid-email', source: 'website' },
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      // Mock validateEmail to return false for invalid email
      const { InputValidator } = require('@/lib/security')
      InputValidator.validateEmail.mockReturnValueOnce(false)

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid subscription data')
      expect(data.details).toContain('Invalid email format')
    })

    it('rejects missing email', async () => {
      const request = createMockRequest({
        body: { source: 'website' },
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid subscription data')
      expect(data.details).toContain('Email is required')
    })

    it('processes requests normally when under rate limit', async () => {
      // This test verifies that requests are processed normally when rate limiting allows it
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      const response = await POST(request)
      
      // Should process normally when under rate limit (our mock always returns true)
      expect(response.status).toBe(200)
      const data = await response.json()
      expect(data.message).toContain('Successfully subscribed')
    })

    it('rejects non-allowed origins', async () => {
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://malicious-site.com',
        },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid request')
    })

    it('handles invalid JSON', async () => {
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      // Mock json() to throw error
      request.json = jest.fn().mockRejectedValue(new Error('Invalid JSON'))

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid JSON')
    })

    it('handles suspicious email content', async () => {
      const request = createMockRequest({
        body: { email: 'test@example.com<script>alert(1)</script>', source: 'website' },
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe('Invalid subscription data')
      expect(data.details).toContain('Invalid email content')
    })

    it('adds default source when not provided', async () => {
      const request = createMockRequest({
        body: { email: 'test@example.com' },
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.message).toBe('Successfully subscribed to newsletter')
    })

    it('handles unexpected errors gracefully', async () => {
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      // Mock an unexpected error during processing
      const { InputValidator } = require('@/lib/security')
      InputValidator.sanitizeText.mockImplementationOnce(() => {
        throw new Error('Unexpected error')
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data.error).toBe('Internal server error')
      expect(data.requestId).toBe('test-uuid-1234')
    })

    it('includes security headers in response', async () => {
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      const response = await POST(request)

      expect(response.headers.get('X-Request-ID')).toBe('test-uuid-1234')
      expect(response.headers.get('Cache-Control')).toBe('no-store')
    })
  })

  describe('Other HTTP Methods', () => {
    it('rejects GET requests', async () => {
      const response = await GET()
      const data = await response.json()

      expect(response.status).toBe(405)
      expect(data.error).toBe('Method not allowed')
    })

    it('rejects PUT requests', async () => {
      const response = await PUT()
      const data = await response.json()

      expect(response.status).toBe(405)
      expect(data.error).toBe('Method not allowed')
    })

    it('rejects DELETE requests', async () => {
      const response = await DELETE()
      const data = await response.json()

      expect(response.status).toBe(405)
      expect(data.error).toBe('Method not allowed')
    })
  })

  describe('Security Context', () => {
    it('extracts IP from different headers', async () => {
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
          'x-forwarded-for': '192.168.1.1, 10.0.0.1',
          'x-real-ip': '172.16.0.1',
        },
      })

      // Remove the ip property to test header extraction
      delete (request as any).ip

      const response = await POST(request)
      expect(response.status).toBe(200)
    })

    it('handles missing IP gracefully', async () => {
      const request = createMockRequest({
        headers: {
          'content-type': 'application/json',
          'origin': 'http://localhost:3000',
        },
      })

      // Remove IP and IP-related headers but keep other headers
      delete (request as any).ip
      request.headers.get = jest.fn((header) => {
        if (['x-forwarded-for', 'x-real-ip'].includes(header)) {
          return null
        }
        return header === 'content-type' ? 'application/json' : 
               header === 'origin' ? 'http://localhost:3000' : null
      })

      const response = await POST(request)
      expect(response.status).toBe(200)
    })
  })
})
