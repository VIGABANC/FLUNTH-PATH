import React from 'react'
import { cn } from '@/lib/utils'

interface ActivityRowProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  title: string
  subtitle?: string
  icon: string
  done?: boolean
}

export function ActivityRow({
  title,
  subtitle,
  icon,
  done = false,
  className,
  ...props
}: ActivityRowProps) {
  return (
    <button
      className={cn(
        'w-full text-start group flex items-center justify-between p-md rounded-xl hover:bg-surface-container transition-colors border border-transparent hover:border-outline-variant cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary',
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-md">
        <div className="w-10 h-10 rounded-full bg-surface-variant flex items-center justify-center text-on-surface-variant group-hover:bg-primary-container group-hover:text-on-primary-container transition-colors">
          <span className="material-symbols-outlined text-[20px] font-semibold">{icon}</span>
        </div>
        <div>
          <h4 className="font-body-md text-body-md text-on-surface dark:text-inverse-on-surface font-semibold flex items-center gap-sm">
            {title}
            {done && (
              <span className="material-symbols-outlined text-[16px] text-secondary font-bold">
                check_circle
              </span>
            )}
          </h4>
          {subtitle && (
            <p className="font-body-sm text-body-sm text-on-surface-variant">{subtitle}</p>
          )}
        </div>
      </div>
      <span aria-hidden="true" className="material-symbols-outlined text-outline-variant group-hover:text-primary transition-colors">
        chevron_right
      </span>
    </button>
  )
}
