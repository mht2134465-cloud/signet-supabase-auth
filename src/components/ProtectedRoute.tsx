import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { BrandMark } from './BrandMark'

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F6F2] flex flex-col items-center justify-center px-6">
        <div className="flex flex-col items-center gap-4">
          <BrandMark />
          <div className="flex items-center gap-2.5 text-sm text-[#525866]">
            <span
              className="inline-block h-4 w-4 rounded-full border-2 border-[#0D5C43] border-t-transparent animate-spin"
              aria-hidden="true"
            />
            <span>Verifying active session</span>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <>{children}</>
}
