import React from 'react'
import { cn } from '@/lib/utils'

interface BentoCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'lowest' | 'low' | 'default' | 'high' | 'highest' | 'outline'
  interactive?: boolean
}

export function BentoCard({
  children,
  className,
  variant = 'lowest',
  interactive = false,
  ...props
}: BentoCardProps) {
  const variantClasses = {
    lowest: 'bg-surface-container-lowest border border-outline-variant',
    low: 'bg-surface-container-low border border-outline-variant',
    default: 'bg-surface-container border border-outline-variant',
    high: 'bg-surface-container-high border border-outline-variant',
    highest: 'bg-surface-container-highest border border-outline-variant',
    outline: 'bg-transparent border border-outline',
  }

  return (
    <div
      className={cn(
        'rounded-2xl p-lg shadow-sm transition-all duration-200 text-start relative overflow-hidden',
        variantClasses[variant],
        interactive && 'cursor-pointer hover:bg-surface-container hover:shadow-md active:scale-[0.99]',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
