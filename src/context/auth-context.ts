import { createContext, useContext } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import type { ProfileUpdateInput, SignInInput, SignUpInput, UserProfile } from '../types/auth'

export interface SignUpOutcome {
  needsEmailVerification: boolean
}

export interface AuthContextValue {
  isConfigured: boolean
  user: User | null
  session: Session | null
  profile: UserProfile | null
  loading: boolean
  profileLoading: boolean
  profileError: string | null
  signUp: (input: SignUpInput) => Promise<SignUpOutcome>
  signIn: (input: SignInInput) => Promise<void>
  signOut: () => Promise<void>
  resendConfirmation: (email: string) => Promise<void>
  updateProfile: (input: ProfileUpdateInput) => Promise<UserProfile>
  updatePassword: (newPassword: string) => Promise<void>
  refreshProfile: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }
  return ctx
}
