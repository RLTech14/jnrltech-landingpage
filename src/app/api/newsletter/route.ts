import { NextRequest, NextResponse } from 'next/server';
import { InputValidator, SecurityLogger, SecurityUtils } from '@/lib/security';
import { getSecurityConfig } from '@/lib/config';

// Rate limiter for email subscriptions
const emailRateLimit = SecurityUtils.createRateLimiter(
  getSecurityConfig().RATE_LIMITING.EMAIL.windowMs,
  getSecurityConfig().RATE_LIMITING.EMAIL.max
);

interface SubscriptionRequest {
  email: string;
  source?: string;
}

interface SecurityContext {
  ip: string;
  userAgent: string;
  timestamp: string;
  requestId: string;
}

function getSecurityContext(request: NextRequest): SecurityContext {
  return {
    ip: request.headers.get('x-forwarded-for')?.split(',')[0] || 
        request.headers.get('x-real-ip') || 
        'unknown',
    userAgent: request.headers.get('user-agent') || 'unknown',
    timestamp: new Date().toISOString(),
    requestId: crypto.randomUUID(),
  };
}

function validateRequest(request: NextRequest): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check content type
  const contentType = request.headers.get('content-type');
  if (!contentType?.includes('application/json')) {
    errors.push('Invalid content type');
  }

  // Check method
  if (request.method !== 'POST') {
    errors.push('Method not allowed');
  }

  // Check origin (CSRF protection)
  const origin = request.headers.get('origin');
  const allowedOrigins = getSecurityConfig().ACCESS_CONTROL.ALLOWED_ORIGINS;
  
  if (origin && !allowedOrigins.includes(origin)) {
    errors.push('Origin not allowed');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

async function validateSubscriptionData(data: unknown): Promise<{ isValid: boolean; sanitizedData?: SubscriptionRequest; errors: string[] }> {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('Invalid request data');
    return { isValid: false, errors };
  }

  const requestData = data as Record<string, unknown>;

  // Validate and sanitize email
  if (!requestData.email || typeof requestData.email !== 'string') {
    errors.push('Email is required');
  } else {
    const sanitizedEmail = InputValidator.sanitizeText(requestData.email.trim(), 254);
    
    if (!InputValidator.validateEmail(sanitizedEmail)) {
      errors.push('Invalid email format');
    } else {
      // Check for suspicious patterns
      const suspiciousPatterns = [
        /[<>]/,
        /javascript:/i,
        /vbscript:/i,
        /data:/i,
        /on\w+=/i,
      ];

      if (suspiciousPatterns.some(pattern => pattern.test(sanitizedEmail))) {
        errors.push('Invalid email content');
      } else {
        return {
          isValid: true,
          sanitizedData: {
            email: sanitizedEmail,
            source: requestData.source && typeof requestData.source === 'string' 
              ? InputValidator.sanitizeText(requestData.source, 50) 
              : 'website',
          },
          errors: [],
        };
      }
    }
  }

  return { isValid: false, errors };
}

async function saveSubscription(data: SubscriptionRequest, context: SecurityContext): Promise<boolean> {
  try {
    // Log the subscription attempt
    SecurityLogger.logSecurityEvent('EMAIL_SUBSCRIPTION_ATTEMPT', {
      email: data.email,
      source: data.source,
      ip: context.ip,
      userAgent: context.userAgent,
      requestId: context.requestId,
    }, 'LOW');

    // In a real application, save to database
    // For now, just simulate the operation
    await new Promise(resolve => setTimeout(resolve, 100));

    // Log successful subscription
    SecurityLogger.logSecurityEvent('EMAIL_SUBSCRIPTION_SUCCESS', {
      email: data.email,
      source: data.source,
      requestId: context.requestId,
    }, 'LOW');

    return true;
  } catch (error) {
    SecurityLogger.logSecurityEvent('EMAIL_SUBSCRIPTION_ERROR', {
      email: data.email,
      error: error instanceof Error ? error.message : 'Unknown error',
      requestId: context.requestId,
    }, 'MEDIUM');

    return false;
  }
}

export async function POST(request: NextRequest) {
  const context = getSecurityContext(request);

  try {
    // 1. Validate request format and security
    const requestValidation = validateRequest(request);
    if (!requestValidation.isValid) {
      SecurityLogger.logSuspiciousActivity('INVALID_SUBSCRIPTION_REQUEST', {
        errors: requestValidation.errors,
        ip: context.ip,
        userAgent: context.userAgent,
        requestId: context.requestId,
      });

      return NextResponse.json(
        { error: 'Invalid request', requestId: context.requestId },
        { status: 400 }
      );
    }

    // 2. Rate limiting
    if (!emailRateLimit(context.ip)) {
      SecurityLogger.logSuspiciousActivity('EMAIL_RATE_LIMIT_EXCEEDED', {
        ip: context.ip,
        userAgent: context.userAgent,
        requestId: context.requestId,
      });

      return NextResponse.json(
        { error: 'Too many requests', requestId: context.requestId },
        { 
          status: 429,
          headers: {
            'Retry-After': '3600', // 1 hour
          },
        }
      );
    }

    // 3. Parse and validate request body
    let requestData;
    try {
      requestData = await request.json();
    } catch (error) {
      SecurityLogger.logSuspiciousActivity('INVALID_JSON_REQUEST', {
        error: error instanceof Error ? error.message : 'Parse error',
        ip: context.ip,
        requestId: context.requestId,
      });

      return NextResponse.json(
        { error: 'Invalid JSON', requestId: context.requestId },
        { status: 400 }
      );
    }

    // 4. Validate and sanitize subscription data
    const dataValidation = await validateSubscriptionData(requestData);
    if (!dataValidation.isValid || !dataValidation.sanitizedData) {
      SecurityLogger.logSuspiciousActivity('INVALID_SUBSCRIPTION_DATA', {
        errors: dataValidation.errors,
        ip: context.ip,
        requestId: context.requestId,
      });

      return NextResponse.json(
        { 
          error: 'Invalid subscription data', 
          details: dataValidation.errors,
          requestId: context.requestId,
        },
        { status: 400 }
      );
    }

    // 5. Save subscription
    const success = await saveSubscription(dataValidation.sanitizedData, context);
    
    if (!success) {
      return NextResponse.json(
        { error: 'Failed to save subscription', requestId: context.requestId },
        { status: 500 }
      );
    }

    // 6. Return success response
    return NextResponse.json(
      { 
        message: 'Successfully subscribed to newsletter',
        requestId: context.requestId,
      },
      { 
        status: 200,
        headers: {
          'X-Request-ID': context.requestId,
          'Cache-Control': 'no-store',
        },
      }
    );

  } catch (error) {
    // Log unexpected errors
    SecurityLogger.logSecurityEvent('SUBSCRIPTION_UNEXPECTED_ERROR', {
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      ip: context.ip,
      requestId: context.requestId,
    }, 'HIGH');

    return NextResponse.json(
      { error: 'Internal server error', requestId: context.requestId },
      { status: 500 }
    );
  }
}

// Only allow POST requests
export async function GET() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: 'Method not allowed' },
    { status: 405 }
  );
}
