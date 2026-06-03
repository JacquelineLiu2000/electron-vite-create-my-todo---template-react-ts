import * as React from 'react'
import { Check } from 'lucide-react'
import { cn } from '@renderer/lib/utils'

export interface CheckboxProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  checked?: boolean
}

export function Checkbox({
  checked = false,
  className,
  ...props
}: CheckboxProps): React.JSX.Element {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      className={cn(
        'flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-300 transition-colors',
        checked ? 'border-zinc-900 bg-zinc-900 text-white' : 'bg-white hover:border-zinc-400',
        className
      )}
      {...props}
    >
      {checked ? <Check className="h-3.5 w-3.5" /> : null}
    </button>
  )
}
