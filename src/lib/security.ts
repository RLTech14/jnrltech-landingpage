import crypto from 'crypto';

/**
 * Security utility functions for OWASP Top 10 protection
 */

// A02: Cryptographic Failures - Secure encryption utilities
export class SecureCrypto {
  private static readonly ALGORITHM = 'aes-256-gcm';
  private static readonly KEY_LENGTH = 32;
  private static readonly IV_LENGTH = 16;
  private static readonly TAG_LENGTH = 16;

  /**
   * Generate a secure random key
   */
  static generateKey(): string {
    return crypto.randomBytes(this.KEY_LENGTH).toString('hex');
  }

  /**
   * Encrypt sensitive data
   */
  static encrypt(data: string, key: string): string {
    try {
      const keyBuffer = Buffer.from(key, 'hex');
      const iv = crypto.randomBytes(this.IV_LENGTH);
      const cipher = crypto.createCipheriv(this.ALGORITHM, keyBuffer, iv);
      cipher.setAAD(Buffer.from('jnrltech-app'));
      
      let encrypted = cipher.update(data, 'utf8', 'hex');
      encrypted += cipher.final('hex');
      
      const tag = cipher.getAuthTag();
      
      return JSON.stringify({
        encrypted,
        iv: iv.toString('hex'),
        tag: tag.toString('hex')
      });
    } catch {
      throw new Error('Encryption failed');
    }
  }

  /**
   * Decrypt sensitive data
   */
  static decrypt(encryptedData: string, key: string): string {
    try {
      const keyBuffer = Buffer.from(key, 'hex');
      const { encrypted, iv, tag } = JSON.parse(encryptedData);
      
      const decipher = crypto.createDecipheriv(this.ALGORITHM, keyBuffer, Buffer.from(iv, 'hex'));
      decipher.setAAD(Buffer.from('jnrltech-app'));
      decipher.setAuthTag(Buffer.from(tag, 'hex'));
      
      let decrypted = decipher.update(encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch {
      throw new Error('Decryption failed');
    }
  }

  /**
   * Hash passwords securely
   */
  static async hashPassword(password: string): Promise<string> {
    const salt = crypto.randomBytes(16).toString('hex');
    return new Promise((resolve, reject) => {
      crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
        if (err) reject(err);
        resolve(`${salt}:${derivedKey.toString('hex')}`);
      });
    });
  }

  /**
   * Verify password against hash
   */
  static async verifyPassword(password: string, hash: string): Promise<boolean> {
    const [salt, originalHash] = hash.split(':');
    return new Promise((resolve, reject) => {
      crypto.pbkdf2(password, salt, 100000, 64, 'sha512', (err, derivedKey) => {
        if (err) reject(err);
        resolve(originalHash === derivedKey.toString('hex'));
      });
    });
  }
}

// A03: Injection - Input validation and sanitization
export class InputValidator {
  /**
   * Sanitize HTML input to prevent XSS
   */
  static sanitizeHtml(input: string): string {
    return input
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;');
  }

  /**
   * Validate email format
   */
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email) && email.length <= 254;
  }

  /**
   * Validate phone number
   */
  static validatePhone(phone: string): boolean {
    const phoneRegex = /^\+?[\d\s\-\(\)]{10,}$/;
    return phoneRegex.test(phone);
  }

  /**
   * Sanitize and validate general text input
   */
  static sanitizeText(input: string, maxLength: number = 255): string {
    if (typeof input !== 'string') {
      throw new Error('Input must be a string');
    }
    
    return input
      .trim()
      .slice(0, maxLength)
      .replace(/[<>]/g, '') // Remove potential HTML tags
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .replace(/data:/gi, '') // Remove data: protocol
      .replace(/vbscript:/gi, ''); // Remove vbscript: protocol
  }

  /**
   * Validate URL
   */
  static validateUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      return ['http:', 'https:'].includes(urlObj.protocol);
    } catch {
      return false;
    }
  }

  /**
   * Prevent SQL injection in user input
   */
  static sanitizeSqlInput(input: string): string {
    return input
      .replace(/[';\\]/g, '') // Remove SQL injection characters
      .replace(/--/g, '') // Remove SQL comments
      .replace(/\/\*.*?\*\//g, '') // Remove SQL block comments
      .replace(/\b(DROP|DELETE|UPDATE|INSERT|CREATE|ALTER|EXEC|EXECUTE)\b/gi, ''); // Remove dangerous SQL keywords
  }
}

// A04: Insecure Design - Secure session management
export class SessionManager {
  private static readonly SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  /**
   * Generate secure session token
   */
  static generateSessionToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Validate session token format
   */
  static validateSessionToken(token: string): boolean {
    return /^[a-f0-9]{64}$/i.test(token);
  }

  /**
   * Check if session is expired
   */
  static isSessionExpired(timestamp: number): boolean {
    return Date.now() - timestamp > this.SESSION_TIMEOUT;
  }
}

// A07: Identification and Authentication Failures - Authentication utilities
export class AuthValidator {
  /**
   * Validate password strength
   */
  static validatePasswordStrength(password: string): {
    isValid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    
    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }
    
    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    
    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }
    
    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }
    
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }
    
    // Check for common passwords
    const commonPasswords = [
      'password', '123456', 'qwerty', 'abc123', 'password123',
      '12345678', 'welcome', 'admin', 'login', 'user'
    ];
    
    if (commonPasswords.includes(password.toLowerCase())) {
      errors.push('Password cannot be a common password');
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * Generate CSRF token
   */
  static generateCSRFToken(): string {
    return crypto.randomBytes(32).toString('base64');
  }

  /**
   * Validate CSRF token
   */
  static validateCSRFToken(token: string, expectedToken: string): boolean {
    if (!token || !expectedToken) return false;
    return crypto.timingSafeEqual(
      Buffer.from(token, 'base64'),
      Buffer.from(expectedToken, 'base64')
    );
  }
}

// A09: Security Logging and Monitoring - Security logger
export class SecurityLogger {
  /**
   * Generate UUID that works in both browser and Node.js
   */
  private static generateUUID(): string {
    // Browser environment - use Web Crypto API if available
    if (typeof self !== 'undefined' && self.crypto?.randomUUID) {
      return self.crypto.randomUUID();
    }
    
    // Node.js environment
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    
    // Fallback: Generate UUID v4 manually
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Log security events
   */
  static logSecurityEvent(
    event: string,
    details: Record<string, unknown>,
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'MEDIUM'
  ): void {
    const logEntry = {
      timestamp: new Date().toISOString(),
      event,
      severity,
      details,
      sessionId: this.generateUUID(),
    };

    // In production, send to proper logging service
    if (process.env.NODE_ENV === 'production') {
      console.error('SECURITY_EVENT:', JSON.stringify(logEntry));
    } else {
      console.log('Security Event:', logEntry);
    }
  }

  /**
   * Log failed authentication attempts
   */
  static logFailedLogin(ip: string, userAgent: string, email?: string): void {
    this.logSecurityEvent('FAILED_LOGIN', {
      ip,
      userAgent,
      email: email ? this.maskEmail(email) : 'unknown',
    }, 'HIGH');
  }

  /**
   * Log suspicious activity
   */
  static logSuspiciousActivity(activity: string, details: Record<string, unknown>): void {
    this.logSecurityEvent('SUSPICIOUS_ACTIVITY', {
      activity,
      ...details,
    }, 'HIGH');
  }

  /**
   * Mask sensitive data for logging
   */
  private static maskEmail(email: string): string {
    const [username, domain] = email.split('@');
    if (username.length <= 2) return `${username}@${domain}`;
    return `${username[0]}${'*'.repeat(username.length - 2)}${username[username.length - 1]}@${domain}`;
  }
}

// A10: Server-Side Request Forgery (SSRF) - URL validation
export class SSRFProtection {
  private static readonly BLOCKED_HOSTS = [
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
    '::1',
    '169.254.169.254', // AWS metadata service
    '100.64.0.0/10', // AWS NAT gateway
  ];

  private static readonly BLOCKED_PORTS = [
    22, 23, 25, 53, 80, 135, 139, 445, 993, 995, 1433, 3306, 3389, 5432, 6379
  ];

  /**
   * Validate external URL to prevent SSRF
   */
  static validateExternalUrl(url: string): boolean {
    try {
      const urlObj = new URL(url);
      
      // Only allow HTTP/HTTPS
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        return false;
      }

      // Check blocked hosts
      if (this.BLOCKED_HOSTS.includes(urlObj.hostname)) {
        return false;
      }

      // Check for private IP ranges
      if (this.isPrivateIP(urlObj.hostname)) {
        return false;
      }

      // Check blocked ports
      const port = parseInt(urlObj.port) || (urlObj.protocol === 'https:' ? 443 : 80);
      if (this.BLOCKED_PORTS.includes(port)) {
        return false;
      }

      return true;
    } catch {
      return false;
    }
  }

  /**
   * Check if IP is in private range
   */
  private static isPrivateIP(hostname: string): boolean {
    const privateRanges = [
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[0-1])\./,
      /^192\.168\./,
      /^127\./,
      /^169\.254\./,
      /^fe80:/i,
      /^::1$/,
    ];

    return privateRanges.some(range => range.test(hostname));
  }
}

// General security utilities
export class SecurityUtils {
  /**
   * Generate secure random string
   */
  static generateSecureRandom(length: number = 32): string {
    return crypto.randomBytes(length).toString('hex');
  }

  /**
   * Constant time string comparison to prevent timing attacks
   */
  static secureCompare(a: string, b: string): boolean {
    if (a.length !== b.length) {
      return false;
    }
    
    return crypto.timingSafeEqual(
      Buffer.from(a),
      Buffer.from(b)
    );
  }

  /**
   * Rate limiting helper
   */
  static createRateLimiter(windowMs: number, maxRequests: number) {
    const requests = new Map<string, { count: number; resetTime: number }>();
    
    return (identifier: string): boolean => {
      const now = Date.now();
      const record = requests.get(identifier);
      
      if (!record || now > record.resetTime) {
        requests.set(identifier, { count: 1, resetTime: now + windowMs });
        return true;
      }
      
      if (record.count >= maxRequests) {
        return false;
      }
      
      record.count++;
      return true;
    };
  }
}
