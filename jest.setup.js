import '@testing-library/jest-dom'

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  
  observe() {
    return null;
  }
  
  disconnect() {
    return null;
  }
  
  unobserve() {
    return null;
  }
};

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(), // Deprecated
    removeListener: jest.fn(), // Deprecated
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock window.scrollTo
Object.defineProperty(window, 'scrollTo', {
  value: jest.fn(),
  writable: true
});

// Mock crypto.randomUUID
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: jest.fn(() => 'test-uuid-1234'),
    randomBytes: jest.fn(() => Buffer.from('test-random-bytes')),
    timingSafeEqual: jest.fn(() => true),
  },
});

// Mock fetch for API calls
global.fetch = jest.fn();

// Mock Node.js Request/Response for API route testing
const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// Use native Headers from Node.js 18+ or polyfill
// Next.js provides Headers, Request, Response via edge runtime
if (typeof Headers === 'undefined') {
  // Fallback Headers implementation for older Node versions
  global.Headers = class Headers {
    constructor(init = {}) {
      this.headers = new Map(Object.entries(init));
    }
    
    get(name) {
      return this.headers.get(name.toLowerCase()) || null;
    }
    
    set(name, value) {
      this.headers.set(name.toLowerCase(), value);
    }
    
    has(name) {
      return this.headers.has(name.toLowerCase());
    }
    
    delete(name) {
      this.headers.delete(name.toLowerCase());
    }
    
    append(name, value) {
      const existing = this.get(name);
      if (existing) {
        this.set(name, `${existing}, ${value}`);
      } else {
        this.set(name, value);
      }
    }
    
    entries() {
      return this.headers.entries();
    }
    
    keys() {
      return this.headers.keys();
    }
    
    values() {
      return this.headers.values();
    }
    
    forEach(callback) {
      this.headers.forEach((value, key) => callback(value, key, this));
    }
    
    [Symbol.iterator]() {
      return this.headers[Symbol.iterator]();
    }
  };
}

// Polyfill for Node.js environment - only for API route tests
// NextRequest from Next.js will be used for middleware tests
if (!global.Request) {
  const OriginalRequest = class Request {
    constructor(input, init = {}) {
      this._url = input;
      this.method = init.method || 'GET';
      this.headers = {
        get: jest.fn((header) => init.headers?.[header.toLowerCase()] || null)
      };
      this.body = init.body;
      this.ip = '127.0.0.1';
    }
    
    get url() {
      return this._url;
    }
    
    json() {
      return Promise.resolve(JSON.parse(this.body || '{}'));
    }
  };
  
  global.Request = OriginalRequest;
}

// Mock Response
if (!global.Response) {
  global.Response = class Response {
    constructor(body, init = {}) {
      this.body = body;
      this.status = init.status || 200;
      this.statusText = init.statusText || 'OK';
      this.headers = new global.Headers(init.headers);
      this.ok = this.status >= 200 && this.status < 300;
    }
    
    json() {
      return Promise.resolve(JSON.parse(this.body || '{}'));
    }
    
    text() {
      return Promise.resolve(this.body || '');
    }
    
    static json(body, init = {}) {
      return new global.Response(JSON.stringify(body), {
        ...init,
        headers: {
          'content-type': 'application/json',
          ...init.headers
        }
      });
    }
  };
}

// Mock console methods to reduce noise in tests
const originalError = console.error;
const originalWarn = console.warn;

beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render is no longer supported') ||
       args[0].includes('DialogTitle') ||
       args[0].includes('DialogContent') ||
       args[0].includes('In HTML, <html> cannot be a child of <div>'))
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
  
  console.warn = (...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('componentWillReceiveProps') ||
       args[0].includes('componentWillUpdate') ||
       args[0].includes('Missing') ||
       args[0].includes('Description') ||
       args[0].includes('aria-describedby'))
    ) {
      return;
    }
    originalWarn.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
  console.warn = originalWarn;
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});
