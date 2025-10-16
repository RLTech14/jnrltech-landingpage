import {
  SecureCrypto,
  InputValidator,
  SecurityLogger,
  SessionManager,
  AuthValidator,
  SecurityUtils,
  SSRFProtection
} from '@/lib/security'

// Mock console methods
const mockConsoleLog = jest.spyOn(console, 'log').mockImplementation()
const mockConsoleError = jest.spyOn(console, 'error').mockImplementation()

describe('Security Library', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('SecureCrypto', () => {
    describe('generateKey', () => {
      it('generates a key of correct length', () => {
        const key = SecureCrypto.generateKey()
        
        expect(key).toBeTruthy()
        expect(typeof key).toBe('string')
        expect(key).toHaveLength(64) // 32 bytes = 64 hex chars
      })

      it('generates unique keys', () => {
        const key1 = SecureCrypto.generateKey()
        const key2 = SecureCrypto.generateKey()
        
        expect(key1).not.toBe(key2)
      })
    })

    describe('encrypt and decrypt', () => {
      it('encrypts and decrypts data correctly', () => {
        const key = SecureCrypto.generateKey()
        const data = 'sensitive information'
        
        const encrypted = SecureCrypto.encrypt(data, key)
        const decrypted = SecureCrypto.decrypt(encrypted, key)
        
        expect(decrypted).toBe(data)
      })

      it('produces different ciphertext for same plaintext', () => {
        const key = SecureCrypto.generateKey()
        const data = 'test data'
        
        const encrypted1 = SecureCrypto.encrypt(data, key)
        const encrypted2 = SecureCrypto.encrypt(data, key)
        
        expect(encrypted1).not.toBe(encrypted2)
      })

      it('throws error with wrong key', () => {
        const key1 = SecureCrypto.generateKey()
        const key2 = SecureCrypto.generateKey()
        const data = 'secret'
        
        const encrypted = SecureCrypto.encrypt(data, key1)
        
        expect(() => {
          SecureCrypto.decrypt(encrypted, key2)
        }).toThrow('Decryption failed')
      })

      it('throws error with invalid encrypted data', () => {
        const key = SecureCrypto.generateKey()
        
        expect(() => {
          SecureCrypto.decrypt('invalid-data', key)
        }).toThrow('Decryption failed')
      })
    })

    describe('hashPassword', () => {
      it('hashes password', async () => {
        const password = 'MySecurePassword123!'
        const hash = await SecureCrypto.hashPassword(password)
        
        expect(hash).toBeTruthy()
        expect(typeof hash).toBe('string')
        expect(hash).toContain(':') // Contains salt:hash
      })

      it('produces different hashes for same password', async () => {
        const password = 'SamePassword123!'
        const hash1 = await SecureCrypto.hashPassword(password)
        const hash2 = await SecureCrypto.hashPassword(password)
        
        expect(hash1).not.toBe(hash2)
      })
    })

    describe('verifyPassword', () => {
      it('verifies correct password', async () => {
        const password = 'CorrectPassword123!'
        const hash = await SecureCrypto.hashPassword(password)
        const isValid = await SecureCrypto.verifyPassword(password, hash)
        
        expect(isValid).toBe(true)
      })

      it('rejects incorrect password', async () => {
        const password = 'CorrectPassword123!'
        const wrongPassword = 'WrongPassword123!'
        const hash = await SecureCrypto.hashPassword(password)
        const isValid = await SecureCrypto.verifyPassword(wrongPassword, hash)
        
        expect(isValid).toBe(false)
      })
    })
  })

  describe('InputValidator', () => {
    describe('sanitizeHtml', () => {
      it('escapes HTML characters', () => {
        const input = '<script>alert("xss")</script>'
        const result = InputValidator.sanitizeHtml(input)
        
        expect(result).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;&#x2F;script&gt;')
      })

      it('escapes all dangerous characters', () => {
        const input = '& < > " \' /'
        const result = InputValidator.sanitizeHtml(input)
        
        expect(result).toBe('&amp; &lt; &gt; &quot; &#x27; &#x2F;')
      })
    })

    describe('validateEmail', () => {
      it('validates correct email formats', () => {
        const validEmails = [
          'test@example.com',
          'user.name@domain.co.uk',
          'user+tag@example.org'
        ]

        validEmails.forEach(email => {
          expect(InputValidator.validateEmail(email)).toBe(true)
        })
      })

      it('rejects invalid email formats', () => {
        const invalidEmails = [
          'invalid-email',
          '@domain.com',
          'user@',
          'user@domain',
          '',
          'a'.repeat(255) + '@domain.com' // Too long
        ]

        invalidEmails.forEach(email => {
          expect(InputValidator.validateEmail(email)).toBe(false)
        })
      })
    })

    describe('validatePhone', () => {
      it('validates correct phone formats', () => {
        const validPhones = [
          '+1234567890',
          '(555) 123-4567',
          '555-123-4567',
          '555 123 4567',
          '15551234567'
        ]

        validPhones.forEach(phone => {
          expect(InputValidator.validatePhone(phone)).toBe(true)
        })
      })

      it('rejects invalid phone formats', () => {
        const invalidPhones = [
          '123',
          'abc-def-ghij',
          '123-45',
          ''
        ]

        invalidPhones.forEach(phone => {
          expect(InputValidator.validatePhone(phone)).toBe(false)
        })
      })
    })

    describe('sanitizeText', () => {
      it('removes dangerous content', () => {
        const input = '<script>alert("xss")</script>javascript:alert(1)onload=alert(1)data:text/html,<script>alert(1)</script>vbscript:alert(1)'
        const result = InputValidator.sanitizeText(input)
        
        expect(result).not.toContain('<script>')
        expect(result).not.toContain('javascript:')
        expect(result).not.toContain('onload=')
        expect(result).not.toContain('data:')
        expect(result).not.toContain('vbscript:')
      })

      it('respects maxLength parameter', () => {
        const input = 'a'.repeat(100)
        const result = InputValidator.sanitizeText(input, 10)
        
        expect(result).toHaveLength(10)
      })

      it('trims whitespace', () => {
        const input = '  test  '
        const result = InputValidator.sanitizeText(input)
        
        expect(result).toBe('test')
      })

      it('throws error for non-string input', () => {
        expect(() => {
          InputValidator.sanitizeText(123 as any)
        }).toThrow('Input must be a string')
      })
    })

    describe('validateUrl', () => {
      it('validates correct URLs', () => {
        const validUrls = [
          'https://example.com',
          'http://test.org',
          'https://subdomain.example.com/path?query=value'
        ]

        validUrls.forEach(url => {
          expect(InputValidator.validateUrl(url)).toBe(true)
        })
      })

      it('rejects invalid URLs', () => {
        const invalidUrls = [
          'javascript:alert(1)',
          'ftp://example.com',
          'not-a-url',
          'data:text/html,<script>alert(1)</script>'
        ]

        invalidUrls.forEach(url => {
          expect(InputValidator.validateUrl(url)).toBe(false)
        })
      })
    })

    describe('sanitizeSqlInput', () => {
      it('removes SQL injection patterns', () => {
        const input = "'; DROP TABLE users; --"
        const result = InputValidator.sanitizeSqlInput(input)
        
        expect(result).not.toContain(';')
        expect(result).not.toContain('DROP')
        expect(result).not.toContain('--')
      })

      it('removes dangerous SQL keywords', () => {
        const input = 'SELECT * FROM users WHERE id = 1; DELETE FROM users;'
        const result = InputValidator.sanitizeSqlInput(input)
        
        expect(result).not.toContain('DELETE')
      })
    })
  })

  describe('SessionManager', () => {
    describe('generateSessionToken', () => {
      it('generates a token', () => {
        const token = SessionManager.generateSessionToken()
        
        expect(token).toBeTruthy()
        expect(typeof token).toBe('string')
        expect(token).toHaveLength(64)
      })

      it('generates unique tokens', () => {
        const token1 = SessionManager.generateSessionToken()
        const token2 = SessionManager.generateSessionToken()
        
        expect(token1).not.toBe(token2)
      })
    })

    describe('validateSessionToken', () => {
      it('validates correct token format', () => {
        const validToken = 'a'.repeat(64)
        expect(SessionManager.validateSessionToken(validToken)).toBe(true)
      })

      it('rejects invalid token formats', () => {
        const invalidTokens = [
          'short',
          'z'.repeat(65),
          'invalid-chars!!!',
          ''
        ]

        invalidTokens.forEach(token => {
          expect(SessionManager.validateSessionToken(token)).toBe(false)
        })
      })
    })

    describe('isSessionExpired', () => {
      it('detects expired sessions', () => {
        const oldTimestamp = Date.now() - (31 * 60 * 1000) // 31 minutes ago
        expect(SessionManager.isSessionExpired(oldTimestamp)).toBe(true)
      })

      it('detects valid sessions', () => {
        const recentTimestamp = Date.now() - (5 * 60 * 1000) // 5 minutes ago
        expect(SessionManager.isSessionExpired(recentTimestamp)).toBe(false)
      })
    })
  })

  describe('AuthValidator', () => {
    describe('validatePasswordStrength', () => {
      it('validates strong passwords', () => {
        const strongPasswords = [
          'MyStr0ng!Password',
          'C0mplex#P@ssw0rd',
          'Secure123!@#'
        ]

        strongPasswords.forEach(password => {
          const result = AuthValidator.validatePasswordStrength(password)
          expect(result.isValid).toBe(true)
          expect(result.errors).toHaveLength(0)
        })
      })

      it('rejects weak passwords', () => {
        const weakPasswords = [
          'weak', // Too short
          'alllowercase', // No uppercase
          'ALLUPPERCASE', // No lowercase
          'NoNumbers!', // No numbers
          'NoSpecialChars123', // No special chars
          'password' // Common password
        ]

        weakPasswords.forEach(password => {
          const result = AuthValidator.validatePasswordStrength(password)
          expect(result.isValid).toBe(false)
          expect(result.errors.length).toBeGreaterThan(0)
        })
      })
    })

    describe('generateCSRFToken', () => {
      it('generates a CSRF token', () => {
        const token = AuthValidator.generateCSRFToken()
        
        expect(token).toBeTruthy()
        expect(typeof token).toBe('string')
      })
    })

    describe('validateCSRFToken', () => {
      it('validates matching tokens', () => {
        const token = AuthValidator.generateCSRFToken()
        const isValid = AuthValidator.validateCSRFToken(token, token)
        
        expect(isValid).toBe(true)
      })

      it('rejects mismatched tokens', () => {
        const token1 = AuthValidator.generateCSRFToken()
        const token2 = AuthValidator.generateCSRFToken()
        const isValid = AuthValidator.validateCSRFToken(token1, token2)
        
        expect(isValid).toBe(false)
      })

      it('rejects empty tokens', () => {
        expect(AuthValidator.validateCSRFToken('', 'test')).toBe(false)
        expect(AuthValidator.validateCSRFToken('test', '')).toBe(false)
      })
    })
  })

  describe('SecurityLogger', () => {
    describe('logSecurityEvent', () => {
      it('logs security events in development', () => {
        const originalEnv = process.env.NODE_ENV
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: 'development',
          writable: true,
          configurable: true
        })
        
        SecurityLogger.logSecurityEvent('TEST_EVENT', { test: 'data' }, 'HIGH')
        
        expect(mockConsoleLog).toHaveBeenCalledWith(
          'Security Event:',
          expect.objectContaining({
            event: 'TEST_EVENT',
            severity: 'HIGH',
            details: { test: 'data' }
          })
        )
        
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: originalEnv,
          writable: true,
          configurable: true
        })
      })

      it('logs security events in production', () => {
        const originalEnv = process.env.NODE_ENV
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation()
        
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: 'production',
          writable: true,
          configurable: true
        })
        
        SecurityLogger.logSecurityEvent('PROD_EVENT', { data: 'test' }, 'CRITICAL')
        
        expect(consoleSpy).toHaveBeenCalledWith(
          'SECURITY_EVENT:',
          expect.stringContaining('PROD_EVENT')
        )
        
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: originalEnv,
          writable: true,
          configurable: true
        })
        consoleSpy.mockRestore()
      })
    })

    describe('logFailedLogin', () => {
      it('logs failed login attempts', () => {
        const originalEnv = process.env.NODE_ENV
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: 'development',
          writable: true,
          configurable: true
        })
        
        SecurityLogger.logFailedLogin('192.168.1.1', 'Mozilla/5.0', 'test@example.com')
        
        expect(mockConsoleLog).toHaveBeenCalledWith(
          'Security Event:',
          expect.objectContaining({
            event: 'FAILED_LOGIN',
            severity: 'HIGH'
          })
        )
        
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: originalEnv,
          writable: true,
          configurable: true
        })
      })
    })

    describe('logSuspiciousActivity', () => {
      it('logs suspicious activity', () => {
        const originalEnv = process.env.NODE_ENV
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: 'development',
          writable: true,
          configurable: true
        })
        
        SecurityLogger.logSuspiciousActivity('UNUSUAL_ACCESS', { ip: '192.168.1.1' })
        
        expect(mockConsoleLog).toHaveBeenCalledWith(
          'Security Event:',
          expect.objectContaining({
            event: 'SUSPICIOUS_ACTIVITY',
            severity: 'HIGH'
          })
        )
        
        Object.defineProperty(process.env, 'NODE_ENV', {
          value: originalEnv,
          writable: true,
          configurable: true
        })
      })
    })
  })

  describe('SSRFProtection', () => {
    describe('validateExternalUrl', () => {
      it('allows valid external URLs', () => {
        const validUrls = [
          'https://api.example.com:8080',
          'http://external-service.org:3000',
          'https://cdn.jsdelivr.net:9000'
        ]

        validUrls.forEach(url => {
          expect(SSRFProtection.validateExternalUrl(url)).toBe(true)
        })
      })

      it('blocks internal URLs', () => {
        const blockedUrls = [
          'http://localhost:3000',
          'http://127.0.0.1:8080',
          'http://0.0.0.0',
          'http://169.254.169.254', // AWS metadata
          'ftp://example.com',
          'javascript:alert(1)'
        ]

        blockedUrls.forEach(url => {
          expect(SSRFProtection.validateExternalUrl(url)).toBe(false)
        })
      })

      it('blocks private IP ranges', () => {
        const privateUrls = [
          'http://10.0.0.1',
          'http://172.16.0.1',
          'http://192.168.1.1'
        ]

        privateUrls.forEach(url => {
          expect(SSRFProtection.validateExternalUrl(url)).toBe(false)
        })
      })
    })
  })

  describe('SecurityUtils', () => {
    describe('generateSecureRandom', () => {
      it('generates random string of specified length', () => {
        const random = SecurityUtils.generateSecureRandom(16)
        
        expect(random).toBeTruthy()
        expect(random).toHaveLength(32) // 16 bytes = 32 hex chars
      })
    })

    describe('secureCompare', () => {
      it('returns true for identical strings', () => {
        const result = SecurityUtils.secureCompare('test', 'test')
        expect(result).toBe(true)
      })

      it('returns false for different strings', () => {
        const result = SecurityUtils.secureCompare('test', 'different')
        expect(result).toBe(false)
      })

      it('returns false for different length strings', () => {
        const result = SecurityUtils.secureCompare('short', 'longer string')
        expect(result).toBe(false)
      })
    })

    describe('createRateLimiter', () => {
      it('allows requests within limit', () => {
        const rateLimiter = SecurityUtils.createRateLimiter(1000, 5)
        
        expect(rateLimiter('user1')).toBe(true)
        expect(rateLimiter('user1')).toBe(true)
        expect(rateLimiter('user1')).toBe(true)
      })

      it('blocks requests over limit', () => {
        const rateLimiter = SecurityUtils.createRateLimiter(1000, 2)
        
        expect(rateLimiter('user1')).toBe(true)
        expect(rateLimiter('user1')).toBe(true)
        expect(rateLimiter('user1')).toBe(false) // Over limit
      })

      it('resets after time window', (done) => {
        const rateLimiter = SecurityUtils.createRateLimiter(100, 1)
        
        expect(rateLimiter('user1')).toBe(true)
        expect(rateLimiter('user1')).toBe(false)
        
        setTimeout(() => {
          expect(rateLimiter('user1')).toBe(true)
          done()
        }, 150)
      })
    })
  })
})
