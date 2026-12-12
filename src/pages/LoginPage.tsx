import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Eye, EyeOff } from 'lucide-react'
import { AuthLayout } from '../components/AuthLayout'
import { FormField } from '../components/FormField'
import { useAuth } from '../context/auth-context'
import { mapAuthError, validateEmail, validateLoginPassword } from '../lib/validation'

interface LocationState {
  from?: {
    pathname?: string
  }
}

export function LoginPage() {
  const { signIn, resendConfirmation, isConfigured } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [touched, setTouched] = useState<{ email: boolean; password: boolean }>({
    email: false,
    password: false,
  })
  const [submitting, setSubmitting] = useState(false)
  const [resending, setResending] = useState(false)
  const [resendSuccess, setResendSuccess] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [needsEmailConfirmation, setNeedsEmailConfirmation] = useState(false)

  const emailError = touched.email ? validateEmail(email) : null
  const passwordError = touched.password ? validateLoginPassword(password) : null

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setTouched({ email: true, password: true })
    setFormError(null)
    setResendSuccess(false)
    setNeedsEmailConfirmation(false)

    const nextEmailError = validateEmail(email)
    const nextPasswordError = validateLoginPassword(password)

    if (nextEmailError || nextPasswordError) {
      return
    }

    setSubmitting(true)
    try {
      await signIn({ email, password })
      const state = location.state as LocationState | null
      const destination =
        state?.from?.pathname && state.from.pathname !== '/login' && state.from.pathname !== '/register'
          ? state.from.pathname
          : '/dashboard'
      navigate(destination, { replace: true })
    } catch (err) {
      const mapped = mapAuthError(err)
      setFormError(mapped.message)
      setNeedsEmailConfirmation(mapped.isEmailNotConfirmed)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleResend() {
    if (validateEmail(email)) return
    setResending(true)
    setResendSuccess(false)
    try {
      await resendConfirmation(email)
      setResendSuccess(true)
      setFormError(null)
    } catch (err) {
      setFormError(mapAuthError(err).message)
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in to your account"
      subtitle="Enter your registered email and password to access your profile dashboard"
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-[#B91C1C]/25 bg-[#FEF2F2] p-3.5 flex items-start gap-2.5 text-xs text-[#B91C1C]"
          >
            <AlertCircle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
            <div className="space-y-2 flex-1">
              <p className="leading-relaxed">{formError}</p>
              {needsEmailConfirmation && (
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resending}
                  className="font-medium underline underline-offset-2 hover:text-[#991B1B] disabled:opacity-60"
                >
                  {resending ? 'Sending verification link...' : 'Resend verification email'}
                </button>
              )}
            </div>
          </div>
        )}

        {resendSuccess && (
          <div
            role="status"
            className="rounded-lg border border-[#0D5C43]/25 bg-[#ECFDF5] p-3.5 flex items-start gap-2.5 text-xs text-[#0D5C43]"
          >
            <CheckCircle2 size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              A new verification link was sent to <span className="font-medium">{email.trim()}</span>.
            </p>
          </div>
        )}

        <FormField
          id="login-email"
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
          error={emailError}
          disabled={submitting}
        />

        <FormField
          id="login-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          autoComplete="current-password"
          placeholder="Enter your password"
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

        <button
          type="submit"
          disabled={submitting || !isConfigured}
          className="w-full h-10 rounded-lg bg-[#0D5C43] hover:bg-[#0A4633] active:scale-[0.99] text-white text-sm font-medium transition-[background-color,transform] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>

        <div className="pt-2 border-t border-[#14171A]/8 flex items-center justify-between text-xs text-[#525866]">
          <span>New to Signet?</span>
          <Link
            to="/register"
            className="font-medium text-[#0D5C43] hover:text-[#0A4633] underline-offset-2 hover:underline"
          >
            Create an account
          </Link>
        </div>
      </form>
    </AuthLayout>
  )
}
