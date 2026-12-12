import type { InputHTMLAttributes, ReactNode } from 'react'

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string | null
  hint?: string
  trailing?: ReactNode
}

export function FormField({
  id,
  label,
  error,
  hint,
  trailing,
  className = '',
  ...inputProps
}: FormFieldProps) {
  const errorId = error ? `${id}-error` : undefined
  const hintId = !error && hint ? `${id}-hint` : undefined
  const describedBy = errorId ?? hintId

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-medium text-[#14171A]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={`w-full h-10 rounded-lg border bg-white px-3 text-sm text-[#14171A] placeholder:text-[#767C89] transition-colors focus:outline-none focus:ring-2 ${
            trailing ? 'pr-10' : ''
          } ${
            error
              ? 'border-[#B91C1C]/60 focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
              : 'border-[#14171A]/15 hover:border-[#14171A]/25 focus:border-[#0D5C43] focus:ring-[#0D5C43]/15'
          } disabled:bg-[#F7F6F2] disabled:text-[#767C89] ${className}`}
          {...inputProps}
        />
        {trailing ? (
          <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>
        ) : null}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-xs text-[#B91C1C]">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-xs text-[#767C89]">
          {hint}
        </p>
      ) : null}
    </div>
  )
}
