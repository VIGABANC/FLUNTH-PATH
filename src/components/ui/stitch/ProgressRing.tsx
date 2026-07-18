import React from 'react'
import { cn } from '@/lib/utils'

interface ProgressRingProps extends React.SVGProps<SVGSVGElement> {
  percent: number
  size?: number
  strokeWidth?: number
  variant?: 'primary' | 'secondary' | 'tertiary'
}

export function ProgressRing({
  percent,
  size = 64,
  strokeWidth = 3,
  variant = 'secondary',
  className,
  ...props
}: ProgressRingProps) {
  const normalizedPercent = Math.min(100, Math.max(0, percent))
  
  const colorClasses = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    tertiary: 'text-tertiary',
  }

  return (
    <div className={cn('relative flex items-center justify-center', className)} style={{ width: size, height: size }}>
      <svg
        className="w-full h-full transform -rotate-90"
        viewBox="0 0 36 36"
        {...props}
      >
        <path
          className="text-surface-variant fill-none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <path
          className={cn('fill-none transition-all duration-500', colorClasses[variant])}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={`${normalizedPercent}, 100`}
          strokeLinecap="round"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="font-label-md text-label-md text-on-surface dark:text-inverse-on-surface select-none">
          {normalizedPercent}%
        </span>
      </div>
    </div>
  )
}
