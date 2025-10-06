import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, style, ...props }, ref) => {
    return (
      <input
        type={type}
        style={{
          borderColor: 'var(--color-border)',
          backgroundColor: 'var(--color-surface-elevated)',
          color: 'var(--color-foreground)',
          ...style
        }}
        className={cn(
          "flex h-10 w-full rounded-lg border px-4 py-2 shadow-sm transition-all file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-[var(--color-text-tertiary)] focus-visible:outline-none focus-visible:border-[var(--color-pink)] focus-visible:ring-2 focus-visible:ring-[var(--color-pink)]/20 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Input.displayName = "Input"

export { Input }
