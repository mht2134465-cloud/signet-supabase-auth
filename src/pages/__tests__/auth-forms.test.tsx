import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { AuthContext, type AuthContextValue } from '../../context/auth-context'
import { LoginPage } from '../LoginPage'
import { RegisterPage } from '../RegisterPage'

function createAuthValue(overrides: Partial<AuthContextValue> = {}): AuthContextValue {
  return {
    isConfigured: true,
    user: null,
    session: null,
    profile: null,
    loading: false,
    profileLoading: false,
    profileError: null,
    signUp: vi.fn(),
    signIn: vi.fn(),
    signOut: vi.fn(),
    resendConfirmation: vi.fn(),
    updateProfile: vi.fn(),
    updatePassword: vi.fn(),
    refreshProfile: vi.fn(),
    ...overrides,
  }
}

describe('authentication forms', () => {
  it('shows validation errors on empty login submission', async () => {
    const user = userEvent.setup()
    const signIn = vi.fn()

    render(
      <AuthContext.Provider value={createAuthValue({ signIn })}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(screen.getByText('Email address is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
    expect(signIn).not.toHaveBeenCalled()
  })

  it('submits valid login credentials and renders mapped Supabase errors', async () => {
    const user = userEvent.setup()
    const signIn = vi.fn().mockRejectedValue(new Error('Invalid login credentials'))

    render(
      <AuthContext.Provider value={createAuthValue({ signIn })}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await user.type(screen.getByLabelText('Email address'), 'ada@engine.org')
    await user.type(screen.getByLabelText('Password'), 'ValidPass1')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(signIn).toHaveBeenCalledWith({
      email: 'ada@engine.org',
      password: 'ValidPass1',
    })
    expect(
      await screen.findByText(
        'Incorrect email or password. Check your credentials and try again.',
      ),
    ).toBeInTheDocument()
  })

  it('validates registration fields and displays verification notice when required', async () => {
    const user = userEvent.setup()
    const signUp = vi.fn().mockResolvedValue({ needsEmailVerification: true })

    render(
      <AuthContext.Provider value={createAuthValue({ signUp })}>
        <MemoryRouter>
          <RegisterPage />
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    await user.type(screen.getByLabelText('Full name'), 'Ada Lovelace')
    await user.type(screen.getByLabelText('Email address'), 'ada@engine.org')
    await user.type(screen.getByLabelText('Password'), 'ValidPass1')
    await user.type(screen.getByLabelText('Confirm password'), 'ValidPass1')
    await user.click(screen.getByRole('button', { name: 'Create account' }))

    expect(signUp).toHaveBeenCalledWith({
      name: 'Ada Lovelace',
      email: 'ada@engine.org',
      password: 'ValidPass1',
    })
    expect(await screen.findByText('Verify your email address')).toBeInTheDocument()
  })
})
