import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '@/components/ui/input'

describe('Input Component', () => {
  describe('Rendering', () => {
    it('renders input element', () => {
      render(<Input placeholder="Enter text" />)
      
      const input = screen.getByPlaceholderText(/enter text/i)
      expect(input).toBeInTheDocument()
      expect(input).toHaveClass('flex', 'h-9', 'w-full')
    })

    it('applies custom className', () => {
      render(<Input className="custom-class" placeholder="Test" />)
      
      const input = screen.getByPlaceholderText(/test/i)
      expect(input).toHaveClass('custom-class')
    })

    it('renders with different input types', () => {
      render(<Input type="email" placeholder="Email" />)
      
      const input = screen.getByPlaceholderText(/email/i)
      expect(input).toHaveAttribute('type', 'email')
    })
  })

  describe('Functionality', () => {
    it('handles value changes', async () => {
      const handleChange = jest.fn()
      const user = userEvent.setup()
      
      render(<Input onChange={handleChange} placeholder="Type here" />)
      
      const input = screen.getByPlaceholderText(/type here/i)
      await user.type(input, 'Hello World')
      
      expect(handleChange).toHaveBeenCalled()
      expect(input).toHaveValue('Hello World')
    })

    it('supports controlled input', () => {
      const { rerender } = render(<Input value="Initial" readOnly />)
      
      const input = screen.getByDisplayValue(/initial/i)
      expect(input).toHaveValue('Initial')
      
      rerender(<Input value="Updated" readOnly />)
      expect(input).toHaveValue('Updated')
    })

    it('handles disabled state', () => {
      render(<Input disabled placeholder="Disabled" />)
      
      const input = screen.getByPlaceholderText(/disabled/i)
      expect(input).toBeDisabled()
    })

    it('handles focus and blur events', async () => {
      const handleFocus = jest.fn()
      const handleBlur = jest.fn()
      const user = userEvent.setup()
      
      render(
        <Input 
          onFocus={handleFocus} 
          onBlur={handleBlur} 
          placeholder="Focus test" 
        />
      )
      
      const input = screen.getByPlaceholderText(/focus test/i)
      
      await user.click(input)
      expect(handleFocus).toHaveBeenCalledTimes(1)
      
      await user.tab()
      expect(handleBlur).toHaveBeenCalledTimes(1)
    })
  })

  describe('Accessibility', () => {
    it('supports aria-label', () => {
      render(<Input aria-label="Custom label" />)
      
      const input = screen.getByLabelText(/custom label/i)
      expect(input).toHaveAttribute('aria-label', 'Custom label')
    })

    it('supports aria-describedby for error messages', () => {
      render(
        <div>
          <Input aria-describedby="error-message" placeholder="Input with error" />
          <div id="error-message">This field is required</div>
        </div>
      )
      
      const input = screen.getByPlaceholderText(/input with error/i)
      expect(input).toHaveAttribute('aria-describedby', 'error-message')
    })

    it('supports required attribute', () => {
      render(<Input required placeholder="Required field" />)
      
      const input = screen.getByPlaceholderText(/required field/i)
      expect(input).toBeRequired()
    })

    it('supports keyboard navigation', async () => {
      const user = userEvent.setup()
      
      render(
        <div>
          <Input placeholder="First input" />
          <Input placeholder="Second input" />
        </div>
      )
      
      const firstInput = screen.getByPlaceholderText(/first input/i)
      const secondInput = screen.getByPlaceholderText(/second input/i)
      
      firstInput.focus()
      expect(firstInput).toHaveFocus()
      
      await user.tab()
      expect(secondInput).toHaveFocus()
    })
  })

  describe('Validation States', () => {
    it('applies error styles with custom class', () => {
      render(
        <Input 
          className="border-red-500 focus:border-red-500" 
          placeholder="Error input" 
        />
      )
      
      const input = screen.getByPlaceholderText(/error input/i)
      expect(input).toHaveClass('border-red-500')
    })

    it('handles maxLength attribute', async () => {
      const user = userEvent.setup()
      
      render(<Input maxLength={5} placeholder="Max 5 chars" />)
      
      const input = screen.getByPlaceholderText(/max 5 chars/i)
      await user.type(input, '123456789')
      
      expect(input).toHaveValue('12345')
    })

    it('handles pattern validation', () => {
      render(
        <Input 
          pattern="[0-9]{3}-[0-9]{3}-[0-9]{4}" 
          placeholder="Phone number" 
        />
      )
      
      const input = screen.getByPlaceholderText(/phone number/i)
      expect(input).toHaveAttribute('pattern', '[0-9]{3}-[0-9]{3}-[0-9]{4}')
    })
  })

  describe('Form Integration', () => {
    it('works within form elements', async () => {
      const handleSubmit = jest.fn((e) => e.preventDefault())
      const user = userEvent.setup()
      
      render(
        <form onSubmit={handleSubmit}>
          <Input name="testInput" placeholder="Form input" />
          <button type="submit">Submit</button>
        </form>
      )
      
      const input = screen.getByPlaceholderText(/form input/i)
      const submitButton = screen.getByRole('button', { name: /submit/i })
      
      await user.type(input, 'test value')
      await user.click(submitButton)
      
      expect(handleSubmit).toHaveBeenCalledTimes(1)
      expect(input).toHaveValue('test value')
    })

    it('supports autoComplete attribute', () => {
      render(<Input autoComplete="email" placeholder="Email" />)
      
      const input = screen.getByPlaceholderText(/email/i)
      expect(input).toHaveAttribute('autoComplete', 'email')
    })
  })

  describe('Custom Props', () => {
    it('forwards additional props', () => {
      render(
        <Input 
          data-testid="custom-input" 
          title="Custom title"
          placeholder="Test"
        />
      )
      
      const input = screen.getByTestId('custom-input')
      expect(input).toHaveAttribute('title', 'Custom title')
    })

    it('handles ref forwarding', () => {
      const inputRef = React.createRef<HTMLInputElement>()
      
      render(<Input ref={inputRef} placeholder="Ref test" />)
      
      expect(inputRef.current).toBeInstanceOf(HTMLInputElement)
      expect(inputRef.current?.placeholder).toBe('Ref test')
    })
  })
})
