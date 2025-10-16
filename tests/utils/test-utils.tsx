import React, { ReactElement } from 'react'
import { render, RenderOptions, RenderResult } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

/**
 * Test utilities for React components
 */

// Custom render function that includes common providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  // Add any global providers here (e.g., theme, router, etc.)
}

const customRender = (
  ui: ReactElement,
  options?: CustomRenderOptions
): RenderResult => {
  return render(ui, {
    // Add wrapper providers if needed
    ...options,
  })
}

// Re-export everything from testing-library
export * from '@testing-library/react'

// Override render method
export { customRender as render }

/**
 * Setup user event with default configuration
 */
export const setupUser = () => {
  return userEvent.setup()
}

/**
 * Mock business info for testing
 */
export const mockBusinessInfo = {
  name: "Test Dry Cleaners",
  tagline: "Test tagline",
  phone: "(555) 123-4567",
  address: {
    street: "123 Test Street",
    city: "Test City",
    state: "TS",
    zip: "12345"
  },
  hours: {
    weekday: "Monday - Friday: 9:00am - 6:00pm",
    saturday: "Saturday: 9:00am - 3:00pm",
    sunday: "Sunday: Closed"
  }
}

/**
 * Mock services data for testing
 */
export const mockServices = [
  {
    icon: "👔",
    title: "Test Service",
    description: "Test description",
    features: ["Feature 1", "Feature 2", "Feature 3"]
  }
]

/**
 * Mock testimonials for testing
 */
export const mockTestimonials = [
  {
    name: "John Doe",
    rating: 5,
    text: "Great service!",
    date: "1 month ago",
    img: "/test-avatar.jpg"
  }
]

/**
 * Mock FAQ data for testing
 */
export const mockFAQs = [
  {
    question: "Test question?",
    answer: "Test answer."
  }
]

/**
 * Helper to create mock API responses
 */
export const createMockFetch = (response: any, status = 200) => {
  return jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(response),
  })
}

/**
 * Helper to wait for all timers and promises
 */
export const waitForAsync = async () => {
  await new Promise(resolve => setTimeout(resolve, 0))
}

/**
 * Helper to create mock intersection observer
 */
export const createMockIntersectionObserver = () => {
  const mockIntersectionObserver = jest.fn()
  mockIntersectionObserver.mockReturnValue({
    observe: () => null,
    unobserve: () => null,
    disconnect: () => null
  })
  
  window.IntersectionObserver = mockIntersectionObserver
  return mockIntersectionObserver
}

/**
 * Helper to mock window.scrollTo
 */
export const mockScrollTo = () => {
  const scrollToSpy = jest.fn()
  Object.defineProperty(window, 'scrollTo', {
    value: scrollToSpy,
    writable: true
  })
  return scrollToSpy
}

/**
 * Helper to mock document.querySelector
 */
export const mockQuerySelector = (element?: HTMLElement | null) => {
  const querySelectorSpy = jest.fn().mockReturnValue(element || {
    scrollIntoView: jest.fn()
  })
  
  Object.defineProperty(document, 'querySelector', {
    value: querySelectorSpy,
    writable: true
  })
  
  return querySelectorSpy
}

/**
 * Helper to create a mock HTMLElement with common methods
 */
export const createMockElement = () => ({
  scrollIntoView: jest.fn(),
  focus: jest.fn(),
  blur: jest.fn(),
  click: jest.fn(),
})

/**
 * Helper to test accessibility
 */
export const testAccessibility = async (component: ReactElement) => {
  const { container } = render(component)
  
  // Basic accessibility checks
  const buttons = container.querySelectorAll('button')
  buttons.forEach(button => {
    expect(button.hasAttribute('type')).toBe(true)
  })
  
  const inputs = container.querySelectorAll('input')
  inputs.forEach(input => {
    if (input.hasAttribute('required')) {
      expect(input.hasAttribute('aria-label')).toBe(true)
    }
  })
  
  return container
}

/**
 * Helper to test keyboard navigation
 */
export const testKeyboardNavigation = async (element: HTMLElement) => {
  const user = setupUser()
  
  // Test Tab navigation
  await user.tab()
  expect(document.activeElement).toBe(element)
  
  // Test Enter key
  await user.keyboard('{Enter}')
  
  // Test Escape key
  await user.keyboard('{Escape}')
}

/**
 * Helper to test responsive design
 */
export const testResponsiveDesign = (component: ReactElement) => {
  // Test mobile viewport
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 375,
  })
  
  const { rerender } = render(component)
  
  // Test tablet viewport
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 768,
  })
  
  rerender(component)
  
  // Test desktop viewport
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: 1024,
  })
  
  rerender(component)
}

/**
 * Helper to generate test IDs
 */
export const generateTestId = (component: string, element?: string) => {
  return element ? `${component}-${element}` : component
}
