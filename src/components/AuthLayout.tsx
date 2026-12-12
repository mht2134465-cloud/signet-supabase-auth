import type { ReactNode } from 'react'
import { AlertTriangle, Database, Lock, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/auth-context'
import { BrandMark } from './BrandMark'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  const { isConfigured } = useAuth()

  return (
    <div className="min-h-screen bg-[#F7F6F2] text-[#14171A] flex flex-col">
      <header className="w-full max-w-[1080px] mx-auto px-6 pt-6 pb-4 flex items-center justify-between">
        <BrandMark />
        <div
          className={`inline-flex items-center gap-2 px-3 py-1 rounded-md border text-xs font-medium ${
            isConfigured
              ? 'bg-[#ECFDF5] border-[#0D5C43]/20 text-[#0D5C43]'
              : 'bg-[#FFFBEB] border-[#92400E]/20 text-[#92400E]'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isConfigured ? 'bg-[#0D5C43]' : 'bg-[#D97706]'
            }`}
            aria-hidden="true"
          />
          <span>{isConfigured ? 'Supabase cloud connected' : 'Environment variables required'}</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[1080px] mx-auto px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
        <section className="lg:col-span-5 space-y-6 order-2 lg:order-1">
          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-[#14171A] leading-tight">
              Account identity backed by PostgreSQL
            </h1>
            <p className="text-sm sm:text-[15px] text-[#525866] leading-relaxed">
              Every registration issues a verified JWT session through Supabase Auth and creates a
              dedicated profile row isolated by Row Level Security.
            </p>
          </div>

          <div className="bg-white border border-[#14171A]/10 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#14171A]/8 pb-3">
              <span className="text-xs font-medium text-[#525866]">Database access model</span>
              <span className="font-mono text-xs text-[#0D5C43]">RLS enabled</span>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-[#525866]">
                  <ShieldCheck size={17} strokeWidth={1.5} />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-[#14171A]">
                    Hashed credential verification
                  </div>
                  <p className="text-xs text-[#525866] leading-relaxed">
                    Passwords are verified server-side by Supabase Auth with zero local credential storage.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-[#525866]">
                  <Database size={17} strokeWidth={1.5} />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-[#14171A]">
                    Permanent profile persistence
                  </div>
                  <p className="text-xs text-[#525866] leading-relaxed">
                    Database triggers synchronize each new account into <code className="font-mono text-[11px] bg-[#F7F6F2] px-1 py-0.5 rounded">public.profiles</code>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="mt-0.5 text-[#525866]">
                  <Lock size={17} strokeWidth={1.5} />
                </div>
                <div className="space-y-0.5">
                  <div className="text-sm font-medium text-[#14171A]">
                    Row-scoped authorization
                  </div>
                  <p className="text-xs text-[#525866] leading-relaxed">
                    PostgreSQL enforces <code className="font-mono text-[11px] bg-[#F7F6F2] px-1 py-0.5 rounded">auth.uid() = id</code> on every select, insert, and update.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="lg:col-span-7 order-1 lg:order-2">
          <div className="bg-white border border-[#14171A]/10 rounded-2xl p-6 sm:p-8 max-w-[480px] mx-auto lg:ml-auto lg:mr-0 shadow-[0_1px_2px_rgba(20,23,26,0.04)]">
            <div className="mb-6 space-y-1.5">
              <h2 className="text-xl font-medium tracking-[-0.015em] text-[#14171A]">{title}</h2>
              <p className="text-sm text-[#525866]">{subtitle}</p>
            </div>

            {!isConfigured && (
              <div
                role="alert"
                className="mb-5 rounded-lg border border-[#92400E]/25 bg-[#FFFBEB] p-3.5 flex items-start gap-2.5 text-xs text-[#92400E]"
              >
                <AlertTriangle size={16} strokeWidth={1.5} className="shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-medium">Supabase configuration missing</div>
                  <p className="leading-relaxed">
                    Set <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
                    <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in{' '}
                    <code className="font-mono">.env.local</code> or your Vercel project environment.
                  </p>
                </div>
              </div>
            )}

            {children}
          </div>
        </section>
      </main>
    </div>
  )
}
