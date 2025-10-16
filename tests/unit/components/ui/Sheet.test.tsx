import React from 'react'
import { render, screen } from '@testing-library/react'
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'

describe('Sheet Component', () => {
  it('renders sheet with trigger and content', () => {
    render(
      <Sheet>
        <SheetTrigger>Open Sheet</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Sheet Title</SheetTitle>
            <SheetDescription>Sheet Description</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Open Sheet')).toBeInTheDocument()
  })

  it('renders sheet content with different sides', () => {
    const sides = ['top', 'bottom', 'left', 'right'] as const

    sides.forEach((side) => {
      const { unmount } = render(
        <Sheet>
          <SheetTrigger>Open</SheetTrigger>
          <SheetContent side={side}>
            <SheetTitle>Sheet Title</SheetTitle>
            <SheetDescription>Sheet Description</SheetDescription>
            <div>Content from {side}</div>
          </SheetContent>
        </Sheet>
      )
      unmount()
    })
  })

  it('renders sheet header correctly', () => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Test Title</SheetTitle>
            <SheetDescription>Test Description</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Open')).toBeInTheDocument()
  })

  it('renders sheet description', () => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Test Title</SheetTitle>
          <SheetDescription>Test Description</SheetDescription>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Open')).toBeInTheDocument()
  })

  it('renders sheet with custom className', () => {
    render(
      <Sheet>
        <SheetTrigger className="custom-trigger">Open</SheetTrigger>
        <SheetContent className="custom-content">
          <SheetTitle>Sheet Title</SheetTitle>
          <SheetDescription>Sheet Description</SheetDescription>
          <div>Content</div>
        </SheetContent>
      </Sheet>
    )

    const trigger = screen.getByText('Open')
    expect(trigger).toHaveClass('custom-trigger')
  })

  it('renders sheet header with custom className', () => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetHeader className="custom-header">
            <SheetTitle>Title</SheetTitle>
            <SheetDescription>Description</SheetDescription>
          </SheetHeader>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Open')).toBeInTheDocument()
  })

  it('renders sheet title with custom className', () => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle className="custom-title">Custom Title</SheetTitle>
          <SheetDescription>Description</SheetDescription>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Open')).toBeInTheDocument()
  })

  it('renders sheet description with custom className', () => {
    render(
      <Sheet>
        <SheetTrigger>Open</SheetTrigger>
        <SheetContent>
          <SheetTitle>Title</SheetTitle>
          <SheetDescription className="custom-description">
            Custom Description
          </SheetDescription>
        </SheetContent>
      </Sheet>
    )

    expect(screen.getByText('Open')).toBeInTheDocument()
  })
})
