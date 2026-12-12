import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import type { User } from '@supabase/supabase-js'
import { AuthContext, type AuthContextValue } from '../../context/auth-context'
import { ProtectedRoute } from '../ProtectedRoute'
import { PublicOnlyRoute } from '../PublicOnlyRoute'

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

describe('route guards', () => {
  it('redirects unauthenticated users from ProtectedRoute to /login', () => {
    render(
      <AuthContext.Provider value={createAuthValue({ user: null, loading: false })}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Secret Dashboard</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Login Screen')).toBeInTheDocument()
    expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument()
  })

  it('renders protected children when user is authenticated', () => {
    const mockUser = { id: 'user-123', email: 'ada@engine.org' } as User

    render(
      <AuthContext.Provider value={createAuthValue({ user: mockUser, loading: false })}>
        <MemoryRouter initialEntries={['/dashboard']}>
          <Routes>
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <div>Secret Dashboard</div>
                </ProtectedRoute>
              }
            />
            <Route path="/login" element={<div>Login Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Secret Dashboard')).toBeInTheDocument()
  })

  it('redirects authenticated users away from PublicOnlyRoute to /dashboard', () => {
    const mockUser = { id: 'user-123', email: 'ada@engine.org' } as User

    render(
      <AuthContext.Provider value={createAuthValue({ user: mockUser, loading: false })}>
        <MemoryRouter initialEntries={['/login']}>
          <Routes>
            <Route
              path="/login"
              element={
                <PublicOnlyRoute>
                  <div>Login Screen</div>
                </PublicOnlyRoute>
              }
            />
            <Route path="/dashboard" element={<div>Dashboard Screen</div>} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>,
    )

    expect(screen.getByText('Dashboard Screen')).toBeInTheDocument()
    expect(screen.queryByText('Login Screen')).not.toBeInTheDocument()
  })
})
