import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, style, ...props }, ref) => {
  return (
    <textarea
      style={{
        borderColor: 'var(--color-border)',
        backgroundColor: 'var(--color-surface-elevated)',
        color: 'var(--color-foreground)',
        ...style
      }}
      className={cn(
        "flex min-h-[100px] w-full rounded-lg border px-4 py-3 shadow-sm transition-all placeholder:text-[var(--color-text-tertiary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-pink)]/20 disabled:cursor-not-allowed disabled:opacity-50 resize-vertical",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
