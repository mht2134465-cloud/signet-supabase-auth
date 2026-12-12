import { Check } from 'lucide-react'
import { evaluatePasswordStrength } from '../lib/validation'

interface PasswordStrengthMeterProps {
  password: string
}

const RULES: Array<{ key: 'minLength' | 'hasUpper' | 'hasLower' | 'hasNumber'; label: string }> = [
  { key: 'minLength', label: 'At least 8 characters' },
  { key: 'hasUpper', label: 'One uppercase letter' },
  { key: 'hasLower', label: 'One lowercase letter' },
  { key: 'hasNumber', label: 'One number' },
]

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const { score, label, checks, isValid } = evaluatePasswordStrength(password)
  const hasInput = password.length > 0

  return (
    <div className="rounded-lg border border-[#14171A]/10 bg-[#F7F6F2]/70 p-3 space-y-2.5">
      <div className="flex items-center justify-between text-xs">
        <span className="text-[#525866] font-medium">Password requirements</span>
        <span
          className={`font-mono tabular-nums font-medium ${
            !hasInput
              ? 'text-[#767C89]'
              : isValid
                ? 'text-[#0D5C43]'
                : score >= 2
                  ? 'text-[#92400E]'
                  : 'text-[#B91C1C]'
          }`}
        >
          {hasInput ? label : 'Required'}
        </span>
      </div>

      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((step) => {
          const filled = hasInput && score >= step
          const barColor = isValid
            ? 'bg-[#0D5C43]'
            : score >= 2
              ? 'bg-[#D97706]'
              : 'bg-[#B91C1C]'

          return (
            <div
              key={step}
              className={`h-1 rounded-full transition-colors ${
                filled ? barColor : 'bg-[#14171A]/10'
              }`}
            />
          )
        })}
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
        {RULES.map((rule) => {
          const passed = checks[rule.key]
          return (
            <li
              key={rule.key}
              className={`flex items-center gap-1.5 text-xs ${
                passed ? 'text-[#0D5C43]' : 'text-[#525866]'
              }`}
            >
              <span
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full border ${
                  passed
                    ? 'border-[#0D5C43] bg-[#0D5C43] text-white'
                    : 'border-[#14171A]/20 bg-white text-transparent'
                }`}
                aria-hidden="true"
              >
                <Check size={10} strokeWidth={2.5} />
              </span>
              <span>{rule.label}</span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
