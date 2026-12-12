export interface UserProfile {
  id: string
  full_name: string
  email: string
  bio: string
  created_at: string
  updated_at: string
}

export interface SignUpInput {
  name: string
  email: string
  password: string
}

export interface SignInInput {
  email: string
  password: string
}

export interface ProfileUpdateInput {
  full_name: string
  bio: string
}

export interface PasswordRequirements {
  minLength: boolean
  hasUpper: boolean
  hasLower: boolean
  hasNumber: boolean
}

export interface PasswordStrengthResult {
  score: number
  label: 'Weak' | 'Fair' | 'Good' | 'Strong'
  checks: PasswordRequirements
  isValid: boolean
}
