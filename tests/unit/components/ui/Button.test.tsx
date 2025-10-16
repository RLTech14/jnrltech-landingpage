import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/button'

describe('Button Component', () => {
  describe('Rendering', () => {
    it('renders button with default variant and size', () => {
      render(<Button>Click me</Button>)
      
      const button = screen.getByRole('button', { name: /click me/i })
      expect(button).toBeInTheDocument()
      expect(button).toHaveClass('bg-primary', 'text-primary-foreground')
    })

    it('renders button with custom variant', () => {
      render(<Button variant="destructive">Delete</Button>)
      
      const button = screen.getByRole('button', { name: /delete/i })
      expect(button).toHaveClass('bg-destructive', 'text-destructive-foreground')
    })

    it('renders button with custom size', () => {
      render(<Button size="lg">Large Button</Button>)
      
      const button = screen.getByRole('button', { name: /large button/i })
      expect(button).toHaveClass('h-10', 'px-8')
    })

    it('renders outline variant correctly', () => {
      render(<Button variant="outline">Outline</Button>)
      
      const button = screen.getByRole('button', { name: /outline/i })
      expect(button).toHaveClass('border', 'border-input', 'bg-background')
    })

    it('renders ghost variant correctly', () => {
      render(<Button variant="ghost">Ghost</Button>)
      
      const button = screen.getByRole('button', { name: /ghost/i })
      expect(button).toHaveClass('hover:bg-accent')
    })
  })

  describe('Functionality', () => {
    it('handles click events', async () => {
      const handleClick = jest.fn()
      const user = userEvent.setup()
      
      render(<Button onClick={handleClick}>Click me</Button>)
      
      const button = screen.getByRole('button', { name: /click me/i })
      await user.click(button)
      
      expect(handleClick).toHaveBeenCalledTimes(1)
    })

    it('does not trigger click when disabled', async () => {
      const handleClick = jest.fn()
      const user = userEvent.setup()
      
      render(<Button onClick={handleClick} disabled>Disabled</Button>)
      
      const button = screen.getByRole('button', { name: /disabled/i })
      expect(button).toBeDisabled()
      
      await user.click(button)
      expect(handleClick).not.toHaveBeenCalled()
    })

    it('shows disabled styles when disabled', () => {
      render(<Button disabled>Disabled Button</Button>)
      
      const button = screen.getByRole('button', { name: /disabled button/i })
      expect(button).toHaveClass('disabled:pointer-events-none', 'disabled:opacity-50')
    })
  })

  describe('Accessibility', () => {
    it('has proper button semantics', () => {
      render(<Button type="button">Accessible Button</Button>)
      
      const button = screen.getByRole('button', { name: /accessible button/i })
      expect(button).toHaveAttribute('type', 'button')
    })

    it('supports keyboard navigation', async () => {
      const handleClick = jest.fn()
      const user = userEvent.setup()
      
      render(<Button onClick={handleClick}>Keyboard Button</Button>)
      
      const button = screen.getByRole('button', { name: /keyboard button/i })
      button.focus()
      
      await user.keyboard('{Enter}')
      expect(handleClick).toHaveBeenCalledTimes(1)
      
      await user.keyboard(' ')
      expect(handleClick).toHaveBeenCalledTimes(2)
    })

    it('supports custom aria-label', () => {
      render(<Button aria-label="Custom label">Button</Button>)
      
      const button = screen.getByRole('button', { name: /custom label/i })
      expect(button).toHaveAttribute('aria-label', 'Custom label')
    })

    it('has focus-visible ring', () => {
      render(<Button>Focus Button</Button>)
      
      const button = screen.getByRole('button', { name: /focus button/i })
      expect(button).toHaveClass('focus-visible:outline-none', 'focus-visible:ring-1')
    })
  })

  describe('AsChild Prop', () => {
    it('renders as child component when asChild is true', () => {
      render(
        <Button asChild>
          <a href="/test">Link Button</a>
        </Button>
      )
      
      const link = screen.getByRole('link', { name: /link button/i })
      expect(link).toBeInTheDocument()
      expect(link).toHaveAttribute('href', '/test')
      expect(link).toHaveClass('bg-primary', 'text-primary-foreground')
    })
  })

  describe('Custom Props', () => {
    it('forwards additional props', () => {
      render(<Button data-testid="custom-button" title="Custom title">Button</Button>)
      
      const button = screen.getByTestId('custom-button')
      expect(button).toHaveAttribute('title', 'Custom title')
    })

    it('merges custom className with variant classes', () => {
      render(<Button className="custom-class">Button</Button>)
      
      const button = screen.getByRole('button', { name: /button/i })
      expect(button).toHaveClass('custom-class', 'bg-primary')
    })
  })

  describe('Icon Support', () => {
    it('renders with icons properly', () => {
      const TestIcon = () => <svg data-testid="test-icon" />
      
      render(
        <Button>
          <TestIcon />
          Button with Icon
        </Button>
      )
      
      const button = screen.getByRole('button', { name: /button with icon/i })
      const icon = screen.getByTestId('test-icon')
      
      expect(button).toBeInTheDocument()
      expect(icon).toBeInTheDocument()
    })
  })
})
