import type { PasswordStrengthResult } from '../types/auth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateName(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Full name is required.'
  }
  if (trimmed.length < 2) {
    return 'Full name must be at least 2 characters.'
  }
  if (trimmed.length > 80) {
    return 'Full name must be 80 characters or fewer.'
  }
  return null
}

export function validateEmail(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Email address is required.'
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.'
  }
  return null
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
  }

  const passedCount = Object.values(checks).filter(Boolean).length
  const isValid = passedCount === 4

  let label: PasswordStrengthResult['label'] = 'Weak'
  if (isValid && password.length >= 12) {
    label = 'Strong'
  } else if (isValid) {
    label = 'Good'
  } else if (passedCount >= 2) {
    label = 'Fair'
  }

  return {
    score: passedCount,
    label,
    checks,
    isValid,
  }
}

export function validateRegistrationPassword(password: string): string | null {
  if (!password) {
    return 'Password is required.'
  }
  const { checks } = evaluatePasswordStrength(password)
  if (!checks.minLength) {
    return 'Password must be at least 8 characters.'
  }
  if (!checks.hasUpper) {
    return 'Password must include at least one uppercase letter.'
  }
  if (!checks.hasLower) {
    return 'Password must include at least one lowercase letter.'
  }
  if (!checks.hasNumber) {
    return 'Password must include at least one number.'
  }
  return null
}

export function validateLoginPassword(password: string): string | null {
  if (!password) {
    return 'Password is required.'
  }
  return null
}

export function validateConfirmPassword(password: string, confirmPassword: string): string | null {
  if (!confirmPassword) {
    return 'Confirm your password.'
  }
  if (password !== confirmPassword) {
    return 'Passwords do not match.'
  }
  return null
}

export function validateBio(bio: string): string | null {
  if (bio.length > 280) {
    return 'Bio must be 280 characters or fewer.'
  }
  return null
}

export interface MappedAuthError {
  message: string
  isEmailNotConfirmed: boolean
}

export function mapAuthError(error: unknown): MappedAuthError {
  const rawMessage =
    error instanceof Error
      ? error.message
      : typeof error === 'object' && error !== null && 'message' in error
        ? String((error as { message: unknown }).message)
        : 'An unexpected error occurred. Please try again.'

  const lower = rawMessage.toLowerCase()

  if (lower.includes('invalid login credentials')) {
    return {
      message: 'Incorrect email or password. Check your credentials and try again.',
      isEmailNotConfirmed: false,
    }
  }

  if (lower.includes('email not confirmed')) {
    return {
      message: 'Your email address is not verified yet. Check your inbox or resend the link.',
      isEmailNotConfirmed: true,
    }
  }

  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return {
      message: 'An account with this email already exists. Sign in instead.',
      isEmailNotConfirmed: false,
    }
  }

  if (lower.includes('password should be at least')) {
    return {
      message: 'Password does not meet the minimum security length requirement.',
      isEmailNotConfirmed: false,
    }
  }

  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return {
      message: 'Too many authentication attempts. Wait a moment before trying again.',
      isEmailNotConfirmed: false,
    }
  }

  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return {
      message: 'Unable to reach Supabase right now. Check your connection and try again.',
      isEmailNotConfirmed: false,
    }
  }

  if (lower.includes('new password should be different')) {
    return {
      message: 'Choose a new password that differs from your current password.',
      isEmailNotConfirmed: false,
    }
  }

  return {
    message: rawMessage,
    isEmailNotConfirmed: false,
  }
}
