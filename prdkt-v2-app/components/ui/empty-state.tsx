"use client"

import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface EmptyStateProps {
  icon?: LucideIcon
  title: string
  description?: string
  action?: React.ReactNode
  variant?: 'default' | 'success' | 'error'
  className?: string
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  variant = 'default',
  className
}: EmptyStateProps) {
  return (
    <div className={cn(
      "flex flex-col items-center justify-center py-12 px-4 text-center",
      "min-h-[400px]", // Prevent tiny empty states
      className
    )}>
      {Icon && (
        <Icon className={cn(
          "w-16 h-16 mb-4 stroke-[1.5]",
          variant === 'success' && "text-neon-lime",
          variant === 'error' && "text-red-bright",
          variant === 'default' && "text-text-tertiary"
        )} />
      )}
      <h3 className="text-xl font-bold text-text-primary mb-2 max-w-[280px]">
        {title}
      </h3>
      {description && (
        <p className="text-sm text-text-secondary mb-6 max-w-[320px] leading-relaxed">
          {description}
        </p>
      )}
      {action}
    </div>
  )
}
