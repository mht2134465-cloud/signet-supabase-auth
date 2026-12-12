import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { getSupabaseClient, isSupabaseConfigured, supabase } from '../lib/supabase'
import { mapAuthError } from '../lib/validation'
import type { ProfileUpdateInput, SignInInput, SignUpInput, UserProfile } from '../types/auth'
import { AuthContext, type AuthContextValue, type SignUpOutcome } from './auth-context'

function deriveFallbackName(user: User): string {
  const metaName =
    typeof user.user_metadata?.full_name === 'string' ? user.user_metadata.full_name.trim() : ''
  if (metaName.length >= 2) {
    return metaName.slice(0, 80)
  }
  const emailLocal = (user.email ?? '').split('@')[0]?.trim() ?? ''
  if (emailLocal.length >= 2) {
    return emailLocal.slice(0, 80)
  }
  return 'Member'
}

async function queryOrProvisionProfile(activeUser: User): Promise<UserProfile> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('profiles')
    .select('id, full_name, email, bio, created_at, updated_at')
    .eq('id', activeUser.id)
    .maybeSingle()

  if (error) {
    throw error
  }

  if (data) {
    return data as UserProfile
  }

  const { data: created, error: insertError } = await client
    .from('profiles')
    .upsert(
      {
        id: activeUser.id,
        full_name: deriveFallbackName(activeUser),
        email: activeUser.email ?? '',
      },
      { onConflict: 'id' },
    )
    .select('id, full_name, email, bio, created_at, updated_at')
    .single()

  if (insertError) {
    throw insertError
  }

  return created as UserProfile
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null)
  const [refreshingProfile, setRefreshingProfile] = useState<boolean>(false)
  const [profileError, setProfileError] = useState<string | null>(null)

  useEffect(() => {
    if (!supabase) {
      return
    }

    let mounted = true

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!mounted) return
        if (error) {
          setSession(null)
          setUser(null)
        } else {
          setSession(data.session)
          setUser(data.session?.user ?? null)
        }
        setLoading(false)
      })
      .catch(() => {
        if (!mounted) return
        setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return
      setSession(nextSession)
      setUser(nextSession?.user ?? null)
      if (!nextSession?.user) {
        setProfile(null)
        setLoadedUserId(null)
        setProfileError(null)
      }
      setLoading(false)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!user || !isSupabaseConfigured) {
      return
    }

    let active = true

    queryOrProvisionProfile(user)
      .then((nextProfile) => {
        if (!active) return
        setProfile(nextProfile)
        setProfileError(null)
        setLoadedUserId(user.id)
      })
      .catch((err) => {
        if (!active) return
        setProfileError(mapAuthError(err).message)
        setLoadedUserId(user.id)
      })

    return () => {
      active = false
    }
  }, [user])

  const signUp = useCallback(async ({ name, email, password }: SignUpInput): Promise<SignUpOutcome> => {
    const client = getSupabaseClient()
    const cleanName = name.trim()
    const cleanEmail = email.trim()

    const { data, error } = await client.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
        },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })

    if (error) {
      throw error
    }

    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists. Sign in instead.')
    }

    return {
      needsEmailVerification: Boolean(data.user && !data.session),
    }
  }, [])

  const signIn = useCallback(async ({ email, password }: SignInInput): Promise<void> => {
    const client = getSupabaseClient()
    const { error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      throw error
    }
  }, [])

  const signOut = useCallback(async (): Promise<void> => {
    const client = getSupabaseClient()
    const { error } = await client.auth.signOut()
    if (error) {
      throw error
    }
    setProfile(null)
    setLoadedUserId(null)
    setProfileError(null)
  }, [])

  const resendConfirmation = useCallback(async (email: string): Promise<void> => {
    const client = getSupabaseClient()
    const { error } = await client.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    })
    if (error) {
      throw error
    }
  }, [])

  const updateProfile = useCallback(
    async ({ full_name, bio }: ProfileUpdateInput): Promise<UserProfile> => {
      const client = getSupabaseClient()
      if (!user) {
        throw new Error('You must be signed in to update your profile.')
      }

      const cleanName = full_name.trim()
      const cleanBio = bio.trim()

      const { data: updatedProfile, error: dbError } = await client
        .from('profiles')
        .update({
          full_name: cleanName,
          bio: cleanBio,
        })
        .eq('id', user.id)
        .select('id, full_name, email, bio, created_at, updated_at')
        .single()

      if (dbError) {
        throw dbError
      }

      const { data: authUpdate, error: authError } = await client.auth.updateUser({
        data: { full_name: cleanName },
      })

      if (!authError && authUpdate.user) {
        setUser(authUpdate.user)
      }

      const nextProfile = updatedProfile as UserProfile
      setProfile(nextProfile)
      setLoadedUserId(user.id)
      setProfileError(null)
      return nextProfile
    },
    [user],
  )

  const updatePassword = useCallback(async (newPassword: string): Promise<void> => {
    const client = getSupabaseClient()
    const { error } = await client.auth.updateUser({
      password: newPassword,
    })
    if (error) {
      throw error
    }
  }, [])

  const refreshProfile = useCallback(async (): Promise<void> => {
    if (!user || !isSupabaseConfigured) return
    setRefreshingProfile(true)
    setProfileError(null)
    try {
      const nextProfile = await queryOrProvisionProfile(user)
      setProfile(nextProfile)
      setLoadedUserId(user.id)
    } catch (err) {
      setProfileError(mapAuthError(err).message)
    } finally {
      setRefreshingProfile(false)
    }
  }, [user])

  const effectiveProfile = user && profile?.id === user.id ? profile : null
  const effectiveProfileLoading =
    Boolean(user && isSupabaseConfigured && loadedUserId !== user.id) || refreshingProfile

  const value = useMemo<AuthContextValue>(
    () => ({
      isConfigured: isSupabaseConfigured,
      user,
      session,
      profile: effectiveProfile,
      loading,
      profileLoading: effectiveProfileLoading,
      profileError,
      signUp,
      signIn,
      signOut,
      resendConfirmation,
      updateProfile,
      updatePassword,
      refreshProfile,
    }),
    [
      user,
      session,
      effectiveProfile,
      loading,
      effectiveProfileLoading,
      profileError,
      signUp,
      signIn,
      signOut,
      resendConfirmation,
      updateProfile,
      updatePassword,
      refreshProfile,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
