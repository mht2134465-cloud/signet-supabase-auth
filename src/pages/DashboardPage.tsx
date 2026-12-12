import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react'
import { BrandMark } from '../components/BrandMark'
import { FormField } from '../components/FormField'
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter'
import { useAuth } from '../context/auth-context'
import {
  mapAuthError,
  validateBio,
  validateConfirmPassword,
  validateName,
  validateRegistrationPassword,
} from '../lib/validation'

function formatTimestamp(isoString: string | number | undefined | null): string {
  if (!isoString) return 'Not available'
  const date = typeof isoString === 'number' ? new Date(isoString * 1000) : new Date(isoString)
  if (Number.isNaN(date.getTime())) return 'Not available'
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function getInitials(name: string, email: string): string {
  const source = name.trim() || email.trim()
  const parts = source.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase() || 'ME'
}

export function DashboardPage() {
  const {
    user,
    session,
    profile,
    profileLoading,
    profileError,
    signOut,
    updateProfile,
    updatePassword,
    refreshProfile,
  } = useAuth()
  const navigate = useNavigate()

  const [draftFullName, setDraftFullName] = useState<string | null>(null)
  const [draftBio, setDraftBio] = useState<string | null>(null)
  const [profileTouched, setProfileTouched] = useState({ fullName: false, bio: false })
  const [savingProfile, setSavingProfile] = useState(false)
  const [profileFeedback, setProfileFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [passwordTouched, setPasswordTouched] = useState({
    newPassword: false,
    confirmNewPassword: false,
  })
  const [savingPassword, setSavingPassword] = useState(false)
  const [passwordFeedback, setPasswordFeedback] = useState<{
    type: 'success' | 'error'
    message: string
  } | null>(null)

  const [signingOut, setSigningOut] = useState(false)
  const [copiedId, setCopiedId] = useState(false)

  const serverFullName =
    profile?.full_name ||
    (typeof user?.user_metadata?.full_name === 'string' ? user.user_metadata.full_name : '')
  const serverBio = profile?.bio ?? ''

  const fullName = draftFullName ?? serverFullName
  const bio = draftBio ?? serverBio

  const displayName = serverFullName || user?.email?.split('@')[0] || 'Member'
  const displayEmail = profile?.email || user?.email || ''
  const isVerified = Boolean(user?.email_confirmed_at)

  const fullNameError = profileTouched.fullName ? validateName(fullName) : null
  const bioError = profileTouched.bio ? validateBio(bio) : null

  const newPasswordError = passwordTouched.newPassword
    ? validateRegistrationPassword(newPassword)
    : null
  const confirmNewPasswordError = passwordTouched.confirmNewPassword
    ? validateConfirmPassword(newPassword, confirmNewPassword)
    : null

  async function handleCopyId() {
    if (!user?.id) return
    try {
      await navigator.clipboard.writeText(user.id)
      setCopiedId(true)
      window.setTimeout(() => setCopiedId(false), 1800)
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  }

  async function handleSignOut() {
    setSigningOut(true)
    try {
      await signOut()
      navigate('/login', { replace: true })
    } finally {
      setSigningOut(false)
    }
  }

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setProfileTouched({ fullName: true, bio: true })
    setProfileFeedback(null)

    const nextNameErr = validateName(fullName)
    const nextBioErr = validateBio(bio)
    if (nextNameErr || nextBioErr) return

    setSavingProfile(true)
    try {
      await updateProfile({ full_name: fullName, bio })
      setDraftFullName(null)
      setDraftBio(null)
      setProfileTouched({ fullName: false, bio: false })
      setProfileFeedback({
        type: 'success',
        message: 'Profile saved to PostgreSQL.',
      })
    } catch (err) {
      setProfileFeedback({
        type: 'error',
        message: mapAuthError(err).message,
      })
    } finally {
      setSavingProfile(false)
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordTouched({ newPassword: true, confirmNewPassword: true })
    setPasswordFeedback(null)

    const nextPwdErr = validateRegistrationPassword(newPassword)
    const nextConfirmErr = validateConfirmPassword(newPassword, confirmNewPassword)
    if (nextPwdErr || nextConfirmErr) return

    setSavingPassword(true)
    try {
      await updatePassword(newPassword)
      setNewPassword('')
      setConfirmNewPassword('')
      setPasswordTouched({ newPassword: false, confirmNewPassword: false })
      setPasswordFeedback({
        type: 'success',
        message: 'Password updated securely.',
      })
    } catch (err) {
      setPasswordFeedback({
        type: 'error',
        message: mapAuthError(err).message,
      })
    } finally {
      setSavingPassword(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#14171A] flex flex-col">
      <header className="bg-white border-b border-[#14171A]/10">
        <div className="max-w-[1120px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <BrandMark />
            <span className="hidden sm:inline-block h-4 w-px bg-[#14171A]/12" aria-hidden="true" />
            <span className="hidden sm:inline-block text-sm font-medium text-[#525866]">
              Account Dashboard
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2.5 pr-2">
              <div className="h-8 w-8 rounded-lg bg-[#0D5C43] text-white text-xs font-medium flex items-center justify-center">
                {getInitials(displayName, displayEmail)}
              </div>
              <div className="text-right">
                <div className="text-xs font-medium text-[#14171A] leading-tight">
                  {displayName}
                </div>
                <div className="text-[11px] text-[#767C89] leading-tight">{displayEmail}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              className="h-9 px-3.5 rounded-lg border border-[#14171A]/15 bg-white hover:bg-[#F7F6F2] text-xs font-medium text-[#14171A] inline-flex items-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
            >
              <LogOut size={14} strokeWidth={1.5} />
              <span>{signingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1120px] mx-auto px-6 py-8 space-y-6">
        <section className="bg-white border border-[#14171A]/10 rounded-2xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="h-14 w-14 rounded-xl bg-[#0D5C43] text-white text-lg font-medium flex items-center justify-center shrink-0">
              {getInitials(displayName, displayEmail)}
            </div>
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl font-medium tracking-[-0.015em] text-[#14171A] truncate">
                  {displayName}
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border ${
                    isVerified
                      ? 'bg-[#ECFDF5] border-[#0D5C43]/20 text-[#0D5C43]'
                      : 'bg-[#FFFBEB] border-[#92400E]/20 text-[#92400E]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isVerified ? 'bg-[#0D5C43]' : 'bg-[#D97706]'
                    }`}
                  />
                  {isVerified ? 'Verified email' : 'Verification pending'}
                </span>
              </div>
              <p className="text-sm text-[#525866] truncate">{displayEmail}</p>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-1.5 border-t md:border-t-0 pt-4 md:pt-0 border-[#14171A]/8">
            <span className="text-xs text-[#767C89]">Supabase User ID</span>
            <div className="inline-flex items-center gap-2">
              <code className="font-mono text-xs tabular-nums text-[#14171A] bg-[#F7F6F2] px-2.5 py-1 rounded-md border border-[#14171A]/8">
                {user?.id ?? '—'}
              </code>
              <button
                type="button"
                onClick={handleCopyId}
                aria-label="Copy user ID"
                className="h-7 w-7 rounded-md border border-[#14171A]/10 bg-white hover:bg-[#F7F6F2] inline-flex items-center justify-center text-[#525866] hover:text-[#14171A] transition-colors cursor-pointer"
              >
                {copiedId ? (
                  <Check size={13} strokeWidth={1.75} className="text-[#0D5C43]" />
                ) : (
                  <Copy size={13} strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-[#14171A]/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-[#14171A]/8 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Database size={16} strokeWidth={1.5} className="text-[#525866]" />
                  <h2 className="text-base font-medium text-[#14171A]">Profile information</h2>
                </div>
                <p className="text-xs text-[#525866]">
                  Stored permanently in PostgreSQL table <code className="font-mono">public.profiles</code> under Row Level Security
                </p>
              </div>
              <button
                type="button"
                onClick={() => void refreshProfile()}
                disabled={profileLoading}
                className="h-8 px-2.5 rounded-lg border border-[#14171A]/12 bg-white hover:bg-[#F7F6F2] text-xs font-medium text-[#525866] hover:text-[#14171A] inline-flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0 cursor-pointer"
              >
                <RefreshCw
                  size={13}
                  strokeWidth={1.5}
                  className={profileLoading ? 'animate-spin' : ''}
                />
                <span>Refresh</span>
              </button>
            </div>

            {profileError && (
              <div
                role="alert"
                className="rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] p-3.5 flex items-start gap-2.5 text-xs text-[#B91C1C]"
              >
                <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-medium">Could not load profile row from database</div>
                  <p>{profileError}</p>
                </div>
              </div>
            )}

            {profileFeedback && (
              <div
                role={profileFeedback.type === 'error' ? 'alert' : 'status'}
                className={`rounded-lg border p-3.5 flex items-start gap-2.5 text-xs ${
                  profileFeedback.type === 'success'
                    ? 'border-[#0D5C43]/25 bg-[#ECFDF5] text-[#0D5C43]'
                    : 'border-[#B91C1C]/25 bg-[#FEF2F2] text-[#B91C1C]'
                }`}
              >
                {profileFeedback.type === 'success' ? (
                  <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                )}
                <span>{profileFeedback.message}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit} noValidate className="space-y-4">
              <FormField
                id="profile-full-name"
                label="Full name"
                type="text"
                value={fullName}
                onChange={(e) => setDraftFullName(e.target.value)}
                onBlur={() => setProfileTouched((prev) => ({ ...prev, fullName: true }))}
                error={fullNameError}
                disabled={profileLoading || savingProfile}
              />

              <FormField
                id="profile-email"
                label="Email address"
                type="email"
                value={displayEmail}
                disabled
                hint="Email is bound to your verified Supabase Auth credential."
              />

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label htmlFor="profile-bio" className="block text-[13px] font-medium text-[#14171A]">
                    Role or bio
                  </label>
                  <span className="font-mono text-[11px] tabular-nums text-[#767C89]">
                    {bio.length}/280
                  </span>
                </div>
                <textarea
                  id="profile-bio"
                  rows={3}
                  placeholder="Add a short note about your role or team"
                  value={bio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  onBlur={() => setProfileTouched((prev) => ({ ...prev, bio: true }))}
                  disabled={profileLoading || savingProfile}
                  aria-invalid={Boolean(bioError)}
                  className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-[#14171A] placeholder:text-[#767C89] transition-colors focus:outline-none focus:ring-2 resize-y ${
                    bioError
                      ? 'border-[#B91C1C]/60 focus:border-[#B91C1C] focus:ring-[#B91C1C]/15'
                      : 'border-[#14171A]/15 hover:border-[#14171A]/25 focus:border-[#0D5C43] focus:ring-[#0D5C43]/15'
                  } disabled:bg-[#F7F6F2] disabled:text-[#767C89]`}
                />
                {bioError && (
                  <p role="alert" className="text-xs text-[#B91C1C]">
                    {bioError}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-[#14171A]/8">
                <div className="text-xs text-[#767C89] tabular-nums">
                  Last updated:{' '}
                  <span className="text-[#525866]">
                    {formatTimestamp(profile?.updated_at ?? profile?.created_at)}
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={profileLoading || savingProfile}
                  className="h-9 px-4 rounded-lg bg-[#0D5C43] hover:bg-[#0A4633] text-white text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save profile'}
                </button>
              </div>
            </form>
          </section>

          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white border border-[#14171A]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#14171A]/8 pb-3.5">
                <ShieldCheck size={16} strokeWidth={1.5} className="text-[#525866]" />
                <h2 className="text-base font-medium text-[#14171A]">Session &amp; security</h2>
              </div>

              <dl className="divide-y divide-[#14171A]/8 text-xs">
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[#525866]">Row Level Security</dt>
                  <dd className="font-mono text-[#0D5C43]">auth.uid() = id</dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[#525866]">Account created</dt>
                  <dd className="text-[#14171A] tabular-nums text-right">
                    {formatTimestamp(profile?.created_at ?? user?.created_at)}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[#525866]">Last sign-in</dt>
                  <dd className="text-[#14171A] tabular-nums text-right">
                    {formatTimestamp(user?.last_sign_in_at)}
                  </dd>
                </div>
                <div className="py-2.5 flex items-center justify-between gap-4">
                  <dt className="text-[#525866]">Token expires</dt>
                  <dd className="text-[#14171A] tabular-nums text-right">
                    {formatTimestamp(session?.expires_at)}
                  </dd>
                </div>
              </dl>
            </section>

            <section className="bg-white border border-[#14171A]/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#14171A]/8 pb-3.5">
                <KeyRound size={16} strokeWidth={1.5} className="text-[#525866]" />
                <h2 className="text-base font-medium text-[#14171A]">Change password</h2>
              </div>

              {passwordFeedback && (
                <div
                  role={passwordFeedback.type === 'error' ? 'alert' : 'status'}
                  className={`rounded-lg border p-3 flex items-start gap-2 text-xs ${
                    passwordFeedback.type === 'success'
                      ? 'border-[#0D5C43]/25 bg-[#ECFDF5] text-[#0D5C43]'
                      : 'border-[#B91C1C]/25 bg-[#FEF2F2] text-[#B91C1C]'
                  }`}
                >
                  {passwordFeedback.type === 'success' ? (
                    <CheckCircle2 size={15} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle size={15} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                  )}
                  <span>{passwordFeedback.message}</span>
                </div>
              )}

              <form onSubmit={handlePasswordSubmit} noValidate className="space-y-3.5">
                <FormField
                  id="dashboard-new-password"
                  label="New password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  onBlur={() => setPasswordTouched((prev) => ({ ...prev, newPassword: true }))}
                  error={newPasswordError}
                  disabled={savingPassword}
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                      className="p-1.5 rounded-md text-[#525866] hover:text-[#14171A] hover:bg-[#F7F6F2] transition-colors"
                    >
                      {showNewPassword ? (
                        <EyeOff size={16} strokeWidth={1.5} />
                      ) : (
                        <Eye size={16} strokeWidth={1.5} />
                      )}
                    </button>
                  }
                />

                {newPassword.length > 0 && <PasswordStrengthMeter password={newPassword} />}

                <FormField
                  id="dashboard-confirm-password"
                  label="Confirm new password"
                  type={showNewPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repeat new password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  onBlur={() =>
                    setPasswordTouched((prev) => ({ ...prev, confirmNewPassword: true }))
                  }
                  error={confirmNewPasswordError}
                  disabled={savingPassword}
                />

                <button
                  type="submit"
                  disabled={savingPassword}
                  className="w-full h-9 rounded-lg border border-[#14171A]/15 bg-[#14171A] hover:bg-[#272B30] text-white text-sm font-medium transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {savingPassword ? 'Updating...' : 'Update password'}
                </button>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
