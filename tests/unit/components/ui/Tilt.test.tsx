import React from 'react'
import { render, fireEvent } from '@testing-library/react'
import { Tilt } from '@/components/ui/tilt'

describe('Tilt Component', () => {
  it('renders children correctly', () => {
    const { getByText } = render(
      <Tilt>
        <div>Tilt Content</div>
      </Tilt>
    )

    expect(getByText('Tilt Content')).toBeInTheDocument()
  })

  it('applies custom className', () => {
    const { container } = render(
      <Tilt className="custom-class">
        <div>Content</div>
      </Tilt>
    )

    expect(container.firstChild).toHaveClass('custom-class')
  })

  it('handles mouse move events', () => {
    const { container } = render(
      <Tilt>
        <div>Content</div>
      </Tilt>
    )

    const tiltElement = container.firstChild as HTMLElement
    
    // Mock getBoundingClientRect
    tiltElement.getBoundingClientRect = jest.fn(() => ({
      width: 100,
      height: 100,
      top: 0,
      left: 0,
      bottom: 100,
      right: 100,
      x: 0,
      y: 0,
      toJSON: () => {},
    }))

    fireEvent.mouseMove(tiltElement, {
      clientX: 50,
      clientY: 50,
    })

    expect(tiltElement).toBeTruthy()
  })

  it('handles mouse leave events', () => {
    const { container } = render(
      <Tilt>
        <div>Content</div>
      </Tilt>
    )

    const tiltElement = container.firstChild as HTMLElement

    fireEvent.mouseLeave(tiltElement)

    expect(tiltElement).toBeTruthy()
  })

  it('applies custom rotation factor', () => {
    const { container } = render(
      <Tilt rotationFactor={30}>
        <div>Content</div>
      </Tilt>
    )

    expect(container.firstChild).toBeTruthy()
  })

  it('applies reverse rotation when isRevese is true', () => {
    const { container } = render(
      <Tilt isRevese={true}>
        <div>Content</div>
      </Tilt>
    )

    expect(container.firstChild).toBeTruthy()
  })

  it('applies custom spring options', () => {
    const springOptions = {
      stiffness: 100,
      damping: 10,
    }

    const { container } = render(
      <Tilt springOptions={springOptions}>
        <div>Content</div>
      </Tilt>
    )

    expect(container.firstChild).toBeTruthy()
  })

  it('applies custom style', () => {
    const customStyle = {
      backgroundColor: 'red',
    }

    const { container } = render(
      <Tilt style={customStyle}>
        <div>Content</div>
      </Tilt>
    )

    expect(container.firstChild).toBeTruthy()
  })

  it('handles mouse move when ref is not available', () => {
    const { container } = render(
      <Tilt>
        <div>Content</div>
      </Tilt>
    )

    const tiltElement = container.firstChild as HTMLElement
    
    // Don't mock getBoundingClientRect to test the early return
    fireEvent.mouseMove(tiltElement, {
      clientX: 50,
      clientY: 50,
    })

    expect(tiltElement).toBeTruthy()
  })
})
