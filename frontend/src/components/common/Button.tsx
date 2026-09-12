import React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center  justify-center rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-blue-500',
        secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300 focus-visible:ring-gray-400',
        ghost: 'bg-transparent hover:bg-gray-100 hover:text-gray-900 focus-visible:ring-gray-300',
        danger: 'bg-rose-700 text-white hover:bg-rose-800 focus-visible:ring-red-500',
        outline: 'bg-white border border-gray-300 text-gray-900 hover:bg-gray-50 focus-visible:ring-gray-300',
        outlineGreen:'bg-white border border-green-600 text-green-700 hover:bg-green-50 focus-visible:ring-green-500',
        outlineBlue:'bg-white border border-blue-600 text-blue-700 hover:bg-blue-50 focus-visible:ring-blue-500',
        outlineRed:'bg-white border border-red-600 text-red-700 hover:bg-red-50 focus-visible:ring-red-500',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4  py-2',
        lg: 'h-12 px-6 text-lg',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
      shape: {
        default: 'rounded',
        pill: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
      shape: 'default',
    },
  },
)

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  children: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, fullWidth, shape, type = 'button', ...props }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(buttonVariants({ variant, size, fullWidth, shape }), className)}
        {...props}
      />
    )
  },
)

Button.displayName = 'Button'

export default Button