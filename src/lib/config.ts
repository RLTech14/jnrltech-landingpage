/**
 * Security configuration for the JnRLTech application
 * Following OWASP security best practices
 */

export const SECURITY_CONFIG = {
  // A01: Broken Access Control - Access control settings
  ACCESS_CONTROL: {
    SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes
    ALLOWED_ORIGINS: [] as string[],
  },

  // A02: Cryptographic Failures - Encryption settings
  CRYPTO: {
    ALGORITHM: 'aes-256-gcm',
    KEY_LENGTH: 32,
    IV_LENGTH: 16,
    SALT_ROUNDS: 12,
    PASSWORD_MIN_LENGTH: 8,
    PASSWORD_REQUIREMENTS: {
      uppercase: true,
      lowercase: true,
      numbers: true,
      symbols: true,
    },
  },

  // A03: Injection - Input validation settings
  INPUT_VALIDATION: {
    MAX_EMAIL_LENGTH: 254,
    MAX_NAME_LENGTH: 100,
    MAX_MESSAGE_LENGTH: 1000,
    MAX_PHONE_LENGTH: 20,
    ALLOWED_FILE_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  },

  // A04: Insecure Design - Security design patterns
  DESIGN: {
    PRINCIPLE_OF_LEAST_PRIVILEGE: true,
    FAIL_SECURE_DEFAULTS: true,
    DEFENSE_IN_DEPTH: true,
    SECURE_BY_DEFAULT: true,
  },

  // A05: Security Misconfiguration - Server security headers
  HEADERS: {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
      "font-src 'self' fonts.gstatic.com",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  },

  // A06: Vulnerable and Outdated Components - Dependency security
  DEPENDENCIES: {
    AUTO_UPDATE_SECURITY_PATCHES: true,
    VULNERABILITY_SCANNING: true,
    DEPENDENCY_AUDIT_FREQUENCY: 'weekly',
    ALLOWED_PACKAGE_REGISTRIES: ['https://registry.npmjs.org/'],
  },

  // A07: Identification and Authentication Failures - Auth settings
  AUTHENTICATION: {
    ENFORCE_MFA: false, // Set to true for production with user accounts
    PASSWORD_HISTORY: 5,
    ACCOUNT_LOCKOUT_ATTEMPTS: 5,
    PASSWORD_EXPIRY_DAYS: 90,
    SESSION_REGENERATION: true,
    SECURE_PASSWORD_RECOVERY: true,
  },

  // A08: Software and Data Integrity Failures - Integrity checks
  INTEGRITY: {
    SUBRESOURCE_INTEGRITY: true,
    CODE_SIGNING: true,
    DEPENDENCY_VERIFICATION: true,
    SECURE_UPDATE_PROCESS: true,
  },

  // A09: Security Logging and Monitoring Failures - Logging config
  LOGGING: {
    SECURITY_EVENTS: true,
    FAILED_LOGIN_ATTEMPTS: true,
    SUSPICIOUS_ACTIVITIES: true,
    DATA_ACCESS_LOGS: true,
    LOG_RETENTION_DAYS: 90,
    REAL_TIME_MONITORING: true,
  },

  // A10: Server-Side Request Forgery (SSRF) - SSRF protection
  SSRF_PROTECTION: {
    WHITELIST_DOMAINS: [
      'googleapis.com',
      'google.com',
      'stripe.com',
    ],
    BLACKLIST_IPS: [
      '127.0.0.1',
      '0.0.0.0',
      '::1',
      '169.254.169.254', // AWS metadata
      '100.64.0.0/10', // AWS NAT gateway
    ],
    BLOCKED_PORTS: [22, 23, 25, 53, 135, 139, 445, 993, 995, 1433, 3306, 3389, 5432, 6379],
    TIMEOUT_MS: 5000,
  },

  // Rate limiting configuration
  RATE_LIMITING: {
    GLOBAL: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // requests per window
    },
    API: {
      windowMs: 15 * 60 * 1000,
      max: 50,
    },
    AUTH: {
      windowMs: 15 * 60 * 1000,
      max: 5, // login attempts
    },
    EMAIL: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 5, // email submissions
    },
  },

  // Content filtering and validation
  CONTENT_FILTERING: {
    BLOCKED_KEYWORDS: [
      'script',
      'javascript',
      'vbscript',
      'onload',
      'onerror',
      'eval',
      'expression',
    ],
    SANITIZATION_ENABLED: true,
    XSS_PROTECTION: true,
    SQL_INJECTION_PROTECTION: true,
  },

  // Business-specific security rules
  BUSINESS_RULES: {
    MAX_SERVICE_REQUESTS_PER_DAY: 10,
    EMAIL_VERIFICATION_REQUIRED: false,
    PHONE_VERIFICATION_REQUIRED: false,
    ADDRESS_VALIDATION_REQUIRED: false,
  },
} as const;

// Environment-specific overrides
export const getSecurityConfig = () => {
  const env = process.env.NODE_ENV;
  const vercelUrl = process.env.VERCEL_URL;
  
  // Build allowed origins dynamically
  const allowedOrigins: string[] = [];
  
  // Add Vercel URLs if available
  if (vercelUrl) {
    allowedOrigins.push(`https://${vercelUrl}`);
  }
  
  // Add development URLs in dev mode
  if (env === 'development') {
    allowedOrigins.push(
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'https://localhost:3000'
    );
  }
  
  return {
    ...SECURITY_CONFIG,
    ACCESS_CONTROL: {
      ...SECURITY_CONFIG.ACCESS_CONTROL,
      ALLOWED_ORIGINS: allowedOrigins,
    },
    LOGGING: {
      ...SECURITY_CONFIG.LOGGING,
      SECURITY_EVENTS: env === 'development', // Always log in dev
    },
    RATE_LIMITING: {
      ...SECURITY_CONFIG.RATE_LIMITING,
      EMAIL: {
        ...SECURITY_CONFIG.RATE_LIMITING.EMAIL,
        // Increase rate limit for test/development environment to avoid flaky tests
        max: (env === 'test' || env === 'development') ? 1000 : SECURITY_CONFIG.RATE_LIMITING.EMAIL.max,
      },
    },
  };
};

// Security utility functions
export const isProductionEnvironment = (): boolean => {
  return process.env.NODE_ENV === 'production';
};

export const getCSPNonce = (): string => {
  return Buffer.from(Math.random().toString()).toString('base64');
};

export const validateEnvironment = (): void => {
  const requiredEnvVars = [
    'NODE_ENV',
  ];

  const missingVars = requiredEnvVars.filter(
    (envVar) => !process.env[envVar]
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`
    );
  }
};

// Security headers helper
export const getSecurityHeaders = () => {
  const config = getSecurityConfig();
  return config.HEADERS;
};

export default SECURITY_CONFIG;
