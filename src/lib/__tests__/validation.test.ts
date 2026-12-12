import { describe, expect, it } from 'vitest'
import {
  evaluatePasswordStrength,
  mapAuthError,
  validateBio,
  validateConfirmPassword,
  validateEmail,
  validateLoginPassword,
  validateName,
  validateRegistrationPassword,
} from '../validation'

describe('validation helpers', () => {
  it('validates user names cleanly', () => {
    expect(validateName('')).toBe('Full name is required.')
    expect(validateName('   ')).toBe('Full name is required.')
    expect(validateName('A')).toBe('Full name must be at least 2 characters.')
    expect(validateName('A'.repeat(81))).toBe('Full name must be 80 characters or fewer.')
    expect(validateName('Ada Lovelace')).toBeNull()
  })

  it('validates email format', () => {
    expect(validateEmail('')).toBe('Email address is required.')
    expect(validateEmail('not-an-email')).toBe('Enter a valid email address.')
    expect(validateEmail('ada@engine.org')).toBeNull()
  })

  it('evaluates password strength and registration rules', () => {
    expect(validateRegistrationPassword('')).toBe('Password is required.')
    expect(validateRegistrationPassword('Short1')).toBe('Password must be at least 8 characters.')
    expect(validateRegistrationPassword('lowercase1')).toBe(
      'Password must include at least one uppercase letter.',
    )
    expect(validateRegistrationPassword('UPPERCASE1')).toBe(
      'Password must include at least one lowercase letter.',
    )
    expect(validateRegistrationPassword('NoDigitsHere')).toBe(
      'Password must include at least one number.',
    )
    expect(validateRegistrationPassword('ValidPass1')).toBeNull()

    const strong = evaluatePasswordStrength('ValidPass1234')
    expect(strong.isValid).toBe(true)
    expect(strong.label).toBe('Strong')
    expect(strong.score).toBe(4)
  })

  it('validates login password, confirmation, and bio', () => {
    expect(validateLoginPassword('')).toBe('Password is required.')
    expect(validateLoginPassword('anything')).toBeNull()

    expect(validateConfirmPassword('ValidPass1', '')).toBe('Confirm your password.')
    expect(validateConfirmPassword('ValidPass1', 'Mismatch1')).toBe('Passwords do not match.')
    expect(validateConfirmPassword('ValidPass1', 'ValidPass1')).toBeNull()

    expect(validateBio('A'.repeat(281))).toBe('Bio must be 280 characters or fewer.')
    expect(validateBio('Security architect')).toBeNull()
  })

  it('maps Supabase auth error messages to clear user copy', () => {
    expect(mapAuthError(new Error('Invalid login credentials'))).toEqual({
      message: 'Incorrect email or password. Check your credentials and try again.',
      isEmailNotConfirmed: false,
    })

    expect(mapAuthError(new Error('Email not confirmed'))).toEqual({
      message: 'Your email address is not verified yet. Check your inbox or resend the link.',
      isEmailNotConfirmed: true,
    })

    expect(mapAuthError(new Error('User already registered'))).toEqual({
      message: 'An account with this email already exists. Sign in instead.',
      isEmailNotConfirmed: false,
    })
  })
})
