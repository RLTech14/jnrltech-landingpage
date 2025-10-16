# Testing Strategy Documentation

This document outlines the comprehensive testing strategy implemented for the Dry Cleaning application, following the 70/20/10 testing pyramid approach.

## 🎯 Testing Strategy Overview

### Testing Distribution
- **70% Unit Tests** - Fast feedback on component logic
- **20% Integration Tests** - Test component interactions  
- **10% E2E Tests** - Critical user paths only

### Testing Stack
- **Unit/Integration**: Jest + React Testing Library
- **E2E**: Playwright
- **Coverage**: Jest Coverage + CI/CD reporting

## 📁 Project Structure

```
tests/
├── utils/
│   └── test-utils.tsx          # Testing utilities and helpers
├── unit/
│   ├── components/ui/          # UI component unit tests
│   ├── lib/                    # Library/utility unit tests
│   └── app/api/               # API route unit tests
├── integration/
│   ├── HomePage.integration.test.tsx    # Component interaction tests
│   └── API.integration.test.ts          # API flow integration tests
└── e2e/
    └── critical-user-flows.spec.ts      # End-to-end user journey tests
```

## 🚀 Quick Start

### Install Dependencies
```bash
npm install
```

### Run All Tests
```bash
# Run the complete test suite
npm run test:all

# Run tests by type
npm run test:unit          # Unit tests only
npm run test:integration   # Integration tests only
npm run test:e2e          # E2E tests only
```

### Development Workflow
```bash
# Watch mode for development
npm run test:watch

# Debug mode with verbose output
npm run test:debug

# Coverage report
npm run test:coverage
```

## 📊 Unit Tests (70%)

### What We Test
- **Component Rendering**: Verify components render correctly with different props
- **User Interactions**: Button clicks, form submissions, input changes
- **State Management**: Component state updates and side effects
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- **Error Handling**: Component error boundaries and validation
- **Security Functions**: Input validation, sanitization, cryptographic functions

### Key Test Files
- `tests/unit/components/ui/Button.test.tsx` - Button component functionality
- `tests/unit/components/ui/Input.test.tsx` - Input component and validation
- `tests/unit/lib/security.test.ts` - Security utility functions
- `tests/unit/app/api/newsletter.test.ts` - API endpoint logic

### Example Unit Test
```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/button'

test('Button handles click events', async () => {
  const handleClick = jest.fn()
  const user = userEvent.setup()
  
  render(<Button onClick={handleClick}>Click me</Button>)
  
  await user.click(screen.getByRole('button'))
  expect(handleClick).toHaveBeenCalledTimes(1)
})
```

## 🔗 Integration Tests (20%)

### What We Test
- **Component Interactions**: How components work together
- **API Integration**: Frontend-backend communication flows
- **Form Workflows**: Complete form submission processes
- **Navigation Flows**: Page routing and section navigation
- **Error Handling**: Error propagation between components
- **Security Integration**: End-to-end security validation

### Key Test Files
- `tests/integration/HomePage.integration.test.tsx` - Full page component interactions
- `tests/integration/API.integration.test.ts` - Complete API request/response flows

### Example Integration Test
```tsx
test('Newsletter subscription flow', async () => {
  const user = userEvent.setup()
  render(<DryCleaningHome />)

  // Navigate to contact section
  await user.click(screen.getByRole('button', { name: /contact/i }))
  
  // Fill and submit form
  await user.type(screen.getByLabelText(/email/i), 'test@example.com')
  await user.click(screen.getByRole('button', { name: /subscribe/i }))
  
  // Verify API call and success feedback
  await waitFor(() => {
    expect(mockFetch).toHaveBeenCalledWith('/api/newsletter', expect.any(Object))
  })
})
```

## 🌐 E2E Tests (10%)

### What We Test
- **Critical User Journeys**: Newsletter signup, contact information access
- **Cross-browser Compatibility**: Chrome, Firefox, Safari, Mobile
- **Performance**: Page load times, responsiveness
- **Accessibility**: Keyboard navigation, screen reader compatibility
- **Error Scenarios**: Network failures, invalid inputs

### Test Environments
- **Desktop**: Chrome, Firefox, Safari
- **Mobile**: Mobile Chrome (Pixel 5), Mobile Safari (iPhone 12)

### Example E2E Test
```typescript
test('User can subscribe to newsletter', async ({ page }) => {
  await page.goto('/')
  
  // Navigate to contact section
  await page.getByRole('button', { name: /contact/i }).click()
  
  // Fill and submit form
  await page.getByPlaceholder(/email/i).fill('test@example.com')
  await page.getByRole('button', { name: /subscribe/i }).click()
  
  // Verify success message
  await expect(page.getByText(/thank you for subscribing/i)).toBeVisible()
})
```

## 📈 Coverage Requirements

### Minimum Coverage Thresholds
```javascript
coverageThreshold: {
  global: {
    branches: 70,
    functions: 70,
    lines: 70,
    statements: 70,
  },
}
```

### Coverage Reports
- **HTML Report**: `coverage/lcov-report/index.html`
- **LCOV**: `coverage/lcov.info`
- **JSON**: `coverage/coverage-final.json`

## 🔧 Testing Utilities

### Custom Test Utils (`tests/utils/test-utils.tsx`)
- **Custom Render**: Wrapper with providers
- **Mock Data**: Business info, services, testimonials
- **Helper Functions**: User events, async operations, accessibility testing
- **Mock Utilities**: API responses, browser APIs

### Key Helper Functions
```tsx
// Setup user events
const user = setupUser()

// Test accessibility
await testAccessibility(<Component />)

// Mock API responses
const mockFetch = createMockFetch({ success: true })
```

## 🏗️ CI/CD Integration

### GitHub Actions Workflow
1. **Install Dependencies**: Node.js setup, npm install
2. **Type Checking**: TypeScript compilation
3. **Linting**: ESLint code quality
4. **Unit Tests**: Jest unit test execution
5. **Integration Tests**: Component interaction testing
6. **Coverage Analysis**: Coverage threshold validation
7. **E2E Tests**: Playwright cross-browser testing
8. **Security Audit**: Dependency vulnerability scanning
9. **Build Verification**: Production build testing

### Test Commands in CI
```yaml
- name: Run unit tests
  run: npm run test:unit
  
- name: Run integration tests  
  run: npm run test:integration
  
- name: Run E2E tests
  run: npm run test:e2e
  
- name: Generate coverage
  run: npm run test:coverage
```

## 🐛 Debugging Tests

### Jest Debugging
```bash
# Run specific test file
npm test -- Button.test.tsx

# Run tests in watch mode
npm run test:watch

# Debug with Node.js debugger
node --inspect-brk ./node_modules/.bin/jest --runInBand

# Verbose output
npm run test:debug
```

### Playwright Debugging
```bash
# Run with UI mode
npm run test:e2e:ui

# Run in headed mode (see browser)
npm run test:e2e:headed

# Debug specific test
npx playwright test --debug critical-user-flows.spec.ts
```

## 📋 Best Practices

### Unit Testing
- ✅ Test component behavior, not implementation
- ✅ Use descriptive test names
- ✅ Test edge cases and error conditions
- ✅ Mock external dependencies
- ✅ Test accessibility features

### Integration Testing
- ✅ Test realistic user workflows
- ✅ Test component communication
- ✅ Verify API integration points
- ✅ Test error handling flows
- ✅ Use real data when possible

### E2E Testing
- ✅ Focus on critical user paths
- ✅ Test across different browsers
- ✅ Verify performance requirements
- ✅ Test mobile responsiveness
- ✅ Keep tests stable and reliable

## 🔄 Continuous Improvement

### Monitoring Test Health
- Track test execution time
- Monitor flaky test rates
- Review coverage trends
- Update tests with feature changes

### Regular Maintenance
- Update test dependencies
- Refactor test utilities
- Remove obsolete tests
- Add tests for new features

## 📞 Support

For questions about the testing strategy:
1. Review this documentation
2. Check existing test examples
3. Run `npm run test:debug` for detailed output
4. Review CI/CD logs for deployment issues

## 🎉 Success Metrics

The testing strategy is successful when:
- ✅ **70%+ Code Coverage** achieved through unit tests
- ✅ **Component Interactions** verified through integration tests
- ✅ **Critical User Paths** working via E2E tests
- ✅ **CI/CD Pipeline** passes all test phases
- ✅ **Fast Feedback** provided to developers
- ✅ **Production Confidence** through comprehensive testing
