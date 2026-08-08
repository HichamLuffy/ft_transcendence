import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps {
  className?: string
  children: React.ReactNode
}

function Card({className, children}: CardProps) {
  return (
    <div className={cn('bg-card text-card-foreground rounded p-4  border shadow-card shadow', className)}>
      {children}
    </div>
  )
}

export default Card