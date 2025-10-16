import React from 'react'
import { render } from '@testing-library/react'
import RootLayout, { metadata } from '@/app/layout'

// Mock the Vercel analytics components
jest.mock('@vercel/speed-insights/next', () => ({
  SpeedInsights: () => <div data-testid="speed-insights" />,
}))

jest.mock('@vercel/analytics/react', () => ({
  Analytics: () => <div data-testid="analytics" />,
}))

// Mock Next.js fonts
jest.mock('next/font/google', () => ({
  Geist: () => ({
    variable: '--font-geist-sans',
    subsets: ['latin'],
  }),
  Geist_Mono: () => ({
    variable: '--font-geist-mono',
    subsets: ['latin'],
  }),
}))

describe('RootLayout', () => {
  it('renders children correctly', () => {
    const { getByText } = render(
      <RootLayout>
        <div>Test Content</div>
      </RootLayout>
    )

    expect(getByText('Test Content')).toBeInTheDocument()
  })

  it('includes SpeedInsights component', () => {
    const { getByTestId } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    )

    expect(getByTestId('speed-insights')).toBeInTheDocument()
  })

  it('includes Analytics component', () => {
    const { getByTestId } = render(
      <RootLayout>
        <div>Content</div>
      </RootLayout>
    )

    expect(getByTestId('analytics')).toBeInTheDocument()
  })

  it('renders without errors', () => {
    const { container } = render(
      <RootLayout>
        <div>Test Content</div>
      </RootLayout>
    )

    // Component renders successfully
    expect(container).toBeTruthy()
  })

  it('wraps children in proper structure', () => {
    const { getByText } = render(
      <RootLayout>
        <main>Main Content</main>
      </RootLayout>
    )

    // Children are rendered
    expect(getByText('Main Content')).toBeInTheDocument()
  })
})

describe('Metadata', () => {
  it('has correct title', () => {
    expect(metadata.title).toBe("Jack's Cleaners - Premium Dry Cleaning Services in Del City, OK")
  })

  it('has correct description', () => {
    expect(metadata.description).toContain('Professional dry cleaning')
    expect(metadata.description).toContain('50+ years of experience')
  })

  it('has correct keywords', () => {
    expect(metadata.keywords).toContain('dry cleaning')
    expect(metadata.keywords).toContain('Del City')
    expect(metadata.keywords).toContain('Oklahoma')
  })

  it('has correct robots configuration', () => {
    expect(metadata.robots).toEqual({
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    })
  })

  it('has correct OpenGraph metadata', () => {
    expect(metadata.openGraph).toMatchObject({
      type: 'website',
      locale: 'en_US',
      url: 'https://drycleaners.com',
      title: "Jack's Cleaners - Premium Dry Cleaning Services",
      siteName: "Jack's Cleaners",
    })
  })

  it('has correct Twitter metadata', () => {
    expect(metadata.twitter).toMatchObject({
      card: 'summary_large_image',
      title: "Jack's Cleaners - Premium Dry Cleaning Services",
    })
  })

  it('has correct category', () => {
    expect(metadata.category).toBe('Business')
  })

  it('has authors defined', () => {
    expect(metadata.authors).toEqual([{ name: "Jack's Cleaners" }])
  })

  it('has creator defined', () => {
    expect(metadata.creator).toBe("Jack's Cleaners")
  })

  it('has publisher defined', () => {
    expect(metadata.publisher).toBe("Jack's Cleaners")
  })
})
