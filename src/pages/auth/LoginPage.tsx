import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { loginSchema, type LoginSchemaValues } from '../../validation/loginSchema'
import { login } from '../../api/auth.api'
import { useAuthStore } from '../../store/authStore'
import { useLocation, useNavigate } from 'react-router-dom'
import { APP_ROUTES } from '../../utils/constants'
import { toAppError } from '../../utils/apiErrors'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { labelClassName } from '../../utils/formStyles'

const CLINIC_LOGO = '/clinic-logo.png'

/* ---------------------------------------------------------------------------
   Showcase panel (left column) — decorative only, hidden below lg
   --------------------------------------------------------------------------- */

function ClinicShowcase() {
  return (
    <section
      aria-hidden="true"
      className="relative hidden w-full overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-navy-800 p-10 text-white lg:flex lg:w-[42%] lg:min-w-[420px] lg:flex-col lg:justify-between"
      data-purpose="brand-showcase"
    >
      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-medium text-teal-100">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-300" />
          Secure Clinic Platform
        </span>

        <h2 className="mt-8 font-heading text-3xl font-bold leading-snug text-white">
          <span className="text-brand-300">Dental Care</span> Management
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Comprehensive clinic operations — manage patient records, appointments,
          billing, expenses, and clinical reports all in one unified platform.
        </p>
      </div>

      <div className="relative z-10 my-8 space-y-4">
        <div className="flex items-start gap-4 rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-white/10">
          <span className="shrink-0 rounded-lg bg-brand-500/20 p-2 text-brand-300">
            <CalendarCheck2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-white">Smart Patient Flow</p>
            <p className="text-[11px] text-slate-300">
              Automated queue, procedure timelines &amp; instant billing.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-300">
        <div className="flex items-center gap-3">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-400/30 bg-brand-400/20 font-medium text-brand-300">
            TF
          </span>
          <span>
            <span className="block font-medium text-white">Dr. Tarek Fahmy</span>
            <span className="text-[11px] text-brand-200">
              Consultant Oral Surgeon
            </span>
          </span>
        </div>
        <span className="rounded bg-white/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-teal-200">
          v3.4 PRO
        </span>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------------
   Page
   --------------------------------------------------------------------------- */

export function LoginPage() {
  useDocumentTitle('Sign in')

  const navigate = useNavigate()
  const location = useLocation()
  const setAuth = useAuthStore((state) => state.setAuth)
  const sessionExpired = useAuthStore((state) => state.sessionExpired)
  const clearSessionExpired = useAuthStore(
    (state) => state.clearSessionExpired,
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    if (sessionExpired) {
      toast.error('Your session has expired. Please sign in again.')
      clearSessionExpired()
    }
  }, [sessionExpired, clearSessionExpired])

  const intended = (
    location.state as {
      from?: { pathname?: string; search?: string; hash?: string }
    } | null
  )?.from
  const destination =
    intended?.pathname && intended.pathname !== APP_ROUTES.login
      ? `${intended.pathname}${intended.search ?? ''}${intended.hash ?? ''}`
      : APP_ROUTES.dashboard

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchemaValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
      rememberMe: false,
    },
  })

  const onSubmit = async (values: LoginSchemaValues) => {
    try {
      setIsSubmitting(true)
      const response = await login(values)
      setAuth(response, values.rememberMe)
      toast.success(`Welcome back, Dr. ${response.firstName}`)
      navigate(destination, { replace: true })
    } catch (error) {
      console.error('Login error:', error)
      toast.error(toAppError(error).message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const usernameError = errors.username?.message
  const passwordError = errors.password?.message

  return (
    <div className="flex min-h-screen w-full flex-col bg-white font-sans text-slate-800 antialiased lg:flex-row">
      {/* Showcase panel fills the left column on large screens */}
      <ClinicShowcase />

      {/* Login column — full height, no floating card */}
      <section
        className="flex min-h-screen flex-1 flex-col bg-white"
        data-purpose="login-form-container"
      >
        {/* Header */}
        <header className="flex w-full items-center px-6 py-5 sm:px-10 lg:px-14">
          <div className="group flex items-center gap-3">
            <img
              alt="Dr. Tarek Fahmy Dental Clinic Logo"
              className="h-12 w-auto rounded-md object-contain transition-transform duration-300 group-hover:scale-105"
              data-purpose="header-brand-logo"
              src={CLINIC_LOGO}
            />
            <div className="hidden sm:block">
              <h1 className="text-sm font-semibold leading-none text-slate-900">
                Dr. Tarek Fahmy
              </h1>
              <p className="mt-1 text-xs text-brand-600">Dental Clinic</p>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8 sm:px-10">
          <div className="mb-8 flex flex-col items-center text-center sm:items-start sm:text-left">
            <div className="group mb-4 flex cursor-default items-center gap-4">
              <img
                alt="Dr. Tarek Fahmy Dental Clinic"
                className="h-20 w-16 rounded-lg border border-slate-100 bg-slate-50 p-1 object-contain transition-transform duration-300 group-hover:scale-105"
                data-purpose="form-clinic-logo"
                src={CLINIC_LOGO}
              />
              <div className="text-left">
                <h2 className="font-heading text-2xl font-bold leading-tight text-slate-900">
                  Welcome back
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Sign in to your account
                </p>
              </div>
            </div>
            <p className="max-w-md text-sm text-slate-500">
              Sign in to access patient charts, schedules, digital billing, and
              clinical laboratory orders.
            </p>
          </div>

          <form className="space-y-4" method="POST" onSubmit={handleSubmit(onSubmit)}>
            {/* Username */}
            <div data-purpose="username-input-group">
              <label
                className={labelClassName}
                htmlFor="username"
              >
                Username
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <UserRound className="h-4 w-4" />
                </span>
                <input
                  aria-describedby={usernameError ? 'username-error' : undefined}
                  aria-invalid={usernameError ? true : undefined}
                  autoComplete="username"
                  className="block w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  id="username"
                  placeholder="Enter your username"
                  type="text"
                  {...register('username')}
                />
              </div>
              {usernameError && (
                <p
                  className="mt-2 text-xs text-red-600"
                  id="username-error"
                  role="alert"
                >
                  {usernameError}
                </p>
              )}
            </div>

            {/* Password */}
            <div data-purpose="password-input-group">
              <label
                className={labelClassName}
                htmlFor="password"
              >
                Password
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <LockKeyhole className="h-4 w-4" />
                </span>
                <input
                  aria-describedby={passwordError ? 'password-error' : undefined}
                  aria-invalid={passwordError ? true : undefined}
                  autoComplete="current-password"
                  className="block w-full rounded-lg border border-slate-300 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  id="password"
                  placeholder="Enter your password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 transition hover:text-slate-600"
                  id="togglePasswordBtn"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {passwordError && (
                <p
                  className="mt-2 text-xs text-red-600"
                  id="password-error"
                  role="alert"
                >
                  {passwordError}
                </p>
              )}
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between">
              <label
                className="flex cursor-pointer select-none items-center gap-2"
                htmlFor="remember_me"
              >
                <input
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  id="remember_me"
                  type="checkbox"
                  {...register('rememberMe')}
                />
                <span className="text-sm text-slate-600">Remember me</span>
              </label>
              <span className="hidden text-xs text-slate-500 sm:inline-block">
                Auth session: 8 hrs
              </span>
            </div>

            {/* Submit */}
            <button
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
              id="submitLoginBtn"
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Security assurance */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-6 text-xs text-slate-500">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              256-bit encrypted
            </span>
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Authorized staff only
            </span>
          </div>
        </main>

        {/* Footer */}
        <footer className="z-10 w-full px-6 py-4 text-center text-xs text-slate-500 sm:px-10">
          <p>
            © {new Date().getFullYear()}{' '}
            <strong className="text-slate-700">
              Dr. Tarek Fahmy Dental Clinic
            </strong>
            . All rights reserved.
          </p>
        </footer>
      </section>
    </div>
  )
}
