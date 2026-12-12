import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { FormField } from '../components/FormField'
import { PasswordStrengthMeter } from '../components/PasswordStrengthMeter'
import { useAuth } from '../context/auth-context'
import {
  mapAuthError,
  validateConfirmPassword,
  validateEmail,
  validateName,
  validateRegistrationPassword,
} from '../lib/validation'

export function RegisterPage() {
  const { signUp, resendConfirmation, isConfigured } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    confirmPassword: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(null)
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)

  const nameError = touched.name ? validateName(name) : null
  const emailError = touched.email ? validateEmail(email) : null
  const passwordError = touched.password ? validateRegistrationPassword(password) : null
  const confirmError = touched.confirmPassword
    ? validateConfirmPassword(password, confirmPassword)
    : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({
      name: true,
      email: true,
      password: true,
      confirmPassword: true,
    })
    setFormError(null)

    const nextNameError = validateName(name)
    const nextEmailError = validateEmail(email)
    const nextPasswordError = validateRegistrationPassword(password)
    const nextConfirmError = validateConfirmPassword(password, confirmPassword)

    if (nextNameError || nextEmailError || nextPasswordError || nextConfirmError) {
      return
    }

    setSubmitting(true)
    try {
      const outcome = await signUp({ name, email, password })
      if (outcome.needsEmailVerification) {
        setPendingVerificationEmail(email.trim())
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      setFormError(mapAuthError(err).message)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    if (!pendingVerificationEmail) return
    setResending(true)
    setResendSuccess(false)
    setFormError(null)
    try {
      await resendConfirmation(pendingVerificationEmail)
      setResendSuccess(true)
    } catch (err) {
      setFormError(mapAuthError(err).message)
    } finally {
      setResending(false)
    }
  }

  if (pendingVerificationEmail) {
    return (
      <AuthLayout
        title="Verify your email address"
        subtitle="Your account and PostgreSQL profile record have been created"
      >
        <div className="space-y-5">
          <div className="rounded-xl border border-[#0D5C43]/20 bg-[#ECFDF5]/60 p-4 flex items-start gap-3">
            <Mail size={18} strokeWidth={1.5} className="text-[#0D5C43] shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-[#14171A]">Confirmation link sent</p>
              <p className="text-xs text-[#525866] leading-relaxed">
                Open the verification email sent to{' '}
                <span className="font-medium text-[#14171A]">{pendingVerificationEmail}</span> to
                activate your session and enter the dashboard.
              </p>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] p-3 text-xs text-[#B91C1C]"
            >
              {formError}
            </div>
          )}

          {resendSuccess && (
            <div
              role="status"
              className="rounded-lg border border-[#0D5C43]/25 bg-[#ECFDF5] p-3 flex items-center gap-2 text-xs text-[#0D5C43]"
            >
              <CheckCircle2 size={15} strokeWidth={1.5} />
              <span>Verification email re-sent.</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending}
              className="flex-1 h-10 rounded-lg border border-[#14171A]/15 bg-white hover:bg-[#F7F6F2] text-sm font-medium text-[#14171A] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {resending ? 'Sending...' : 'Resend email'}
            </button>
            <Link
              to="/login"
              className="flex-1 h-10 rounded-lg bg-[#0D5C43] hover:bg-[#0A4633] text-white text-sm font-medium inline-flex items-center justify-center transition-colors"
            >
              Continue to sign in
            </Link>
          </div>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create an account"
      subtitle="Register with your name, email, and a strong password stored securely in Supabase"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] p-3.5 flex items-start gap-2.5 text-xs text-[#B91C1C]"
          >
            <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
            <p className="leading-relaxed">{formError}</p>
          </div>
        )}

        <FormField
          id="register-name"
          label="Full name"
          type="text"
          autoComplete="name"
          placeholder="Ada Lovelace"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
          error={nameError}
          disabled={submitting}
        />

        <FormField
          id="register-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="ada@analyticalengine.org"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          error={emailError}
          disabled={submitting}
        />

        <div className="space-y-2.5">
          <FormField
            id="register-password"
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            placeholder="Create a strong password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
            error={passwordError}
            disabled={submitting}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1.5 rounded-md text-[#525866] hover:text-[#14171A] hover:bg-[#F7F6F2] transition-colors"
              >
                {showPassword ? (
                  <EyeOff size={16} strokeWidth={1.5} />
                ) : (
                  <Eye size={16} strokeWidth={1.5} />
                )}
              </button>
            }
          />
          <PasswordStrengthMeter password={password} />
        </div>

        <FormField
          id="register-confirm-password"
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, confirmPassword: true }))}
          error={confirmError}
          disabled={submitting}
        />

        <button
          type="submit"
          disabled={submitting || !isConfigured}
          className="w-full h-10 rounded-lg bg-[#0D5C43] hover:bg-[#0A4633] active:scale-[0.99] text-white text-sm font-medium transition-[background-color,transform] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {submitting ? 'Creating account...' : 'Create account'}
        </button>

        <div className="pt-2 border-t border-[#14171A]/8 flex items-center justify-between text-xs text-[#525866]">
          <span>Already registered?</span>
          <Link
            to="/login"
            className="font-medium text-[#0D5C43] hover:text-[#0A4633] underline-offset-2 hover:underline"
          >
            Sign in
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
