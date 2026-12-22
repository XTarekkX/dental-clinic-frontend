import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { format } from 'date-fns'
import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { loginSchema, type LoginSchemaValues } from '../../validation/loginSchema'
import { login } from '../../api/auth.api'
import { useAuthStore } from '../../store/authStore'
import { useLocation, useNavigate } from 'react-router-dom'
import { APP_ROUTES } from '../../utils/constants'
import { toAppError } from '../../utils/apiErrors'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { labelClassName } from '../../utils/formStyles'

const MARK = '/mark.png'

/* ---------------------------------------------------------------------------
   Showcase panel (left column) — decorative only, hidden below lg.
   The clinic's own mark, enlarged and bled off the corner, over the deep
   teal field; the product's day underneath it.
   --------------------------------------------------------------------------- */

const SHOWCASE_SCHEDULE = [
  { time: '09:00', patient: 'Omar Hassan', reason: 'Routine cleaning', status: 'Completed' },
  { time: '10:30', patient: 'Layla Ibrahim', reason: 'Root canal, upper left molar', status: 'In progress' },
  { time: '12:00', patient: 'Youssef Farid', reason: 'Crown fitting', status: 'Checked in' },
  { time: '14:00', patient: 'Nour El-Sayed', reason: 'Wisdom tooth consultation', status: 'Open' },
  { time: '16:30', patient: 'Karim Adel', reason: 'Filling, lower right premolar', status: 'Open' },
] as const

const statusDot: Record<string, string> = {
  Completed: 'bg-[#6EE7B7]',
  'In progress': 'bg-[#FDBA74]',
  'Checked in': 'bg-[#FCD34D]',
  Open: 'bg-[#93C5FD]',
}

function ClinicShowcase() {
  const today = format(new Date(), 'EEE d MMM')

  return (
    <section
      aria-hidden="true"
      className="relative hidden w-full flex-col overflow-hidden bg-brand-950 p-10 text-white lg:flex lg:w-[42%] lg:min-w-[420px]"
      data-purpose="brand-showcase"
    >
      {/* The mark, anchored in the empty corner, doing the work of a
          texture — it sits below the ledger, never under the type. */}
      <img
        src={MARK}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 w-[360px] max-w-none opacity-[0.07]"
      />

      <div className="relative z-10">
        <h2 className="font-heading text-[2.5rem] font-medium leading-[1.1] tracking-[-0.015em] text-white">
          Today at the clinic
        </h2>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-brand-200">
          Charts, appointments, billing and clinical reports for the practice,
          in one place.
        </p>
      </div>

      {/* The product itself: today's schedule, as a ledger — no card. */}
      <div className="relative z-10 mt-12">
        <div className="flex items-baseline justify-between border-b border-white/15 pb-3">
          <p className="text-sm font-medium text-white">Today · {today}</p>
          <p className="text-xs tabular-nums text-brand-300">
            {SHOWCASE_SCHEDULE.length} appointments
          </p>
        </div>
        <ul className="[&>li:last-child]:border-b-0">
          {SHOWCASE_SCHEDULE.map((row) => (
            <li
              key={row.time}
              className="flex items-center gap-3 border-b border-white/[0.08] py-3.5"
            >
              <span className="w-12 shrink-0 text-xs font-medium tabular-nums text-brand-200">
                {row.time}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-white">
                {row.patient}
              </span>
              <span className="hidden min-w-0 flex-1 truncate text-xs text-brand-300 xl:block">
                {row.reason}
              </span>
              <span className="flex w-[104px] shrink-0 items-center justify-end gap-1.5 text-xs text-brand-100">
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDot[row.status]}`}
                />
                <span>{row.status}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="relative z-10 mt-auto flex items-center gap-3 border-t border-white/15 pt-4 text-xs text-brand-200">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 font-medium text-white">
          TF
        </span>
        <span>
          <span className="block font-medium text-white">Dr. Tarek Fahmy</span>
          <span className="text-[11px] text-brand-300">
            Consultant Oral Surgeon
          </span>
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
      toast.success('Signed in')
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
          <div className="flex items-center gap-3">
            <img
              alt=""
              src={MARK}
              className="h-11 w-auto"
            />
            <div className="hidden sm:block">
              <p className="text-sm font-semibold leading-none text-slate-900">
                Dr. Tarek Fahmy
              </p>
              <p className="mt-1 text-xs text-brand-600">Dental Clinic</p>
            </div>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-8 sm:px-10">
          <div className="mb-8">
            <h1 className="font-heading text-[2rem] font-medium leading-[1.15] tracking-[-0.01em] text-slate-900">
              Sign in
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-600">
              Patient charts, schedules, digital billing and clinical
              laboratory orders.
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
                  className="block w-full rounded-lg border border-slate-400 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  id="username"
                  placeholder="Username"
                  type="text"
                  {...register('username')}
                />
              </div>
              {usernameError && (
                <p
                  className="mt-2 text-xs text-clay-700"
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
                  className="block w-full rounded-lg border border-slate-400 bg-white py-3 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                  id="password"
                  placeholder="Password"
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                />
                <button
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-500 transition hover:text-slate-700"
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
                  className="mt-2 text-xs text-clay-700"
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
                  className="h-4 w-4 rounded border-slate-400 text-brand-600 focus:ring-brand-500"
                  id="remember_me"
                  type="checkbox"
                  {...register('rememberMe')}
                />
                <span className="text-sm text-slate-600">Remember me</span>
              </label>
            </div>

            {/* Submit */}
            <button
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              disabled={isSubmitting}
              id="submitLoginBtn"
              type="submit"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Signing in…</span>
                </>
              ) : (
                <span>Sign in</span>
              )}
            </button>
          </form>

          {/* Access note */}
          <p className="mt-8 flex items-center gap-2 border-t border-slate-200 pt-6 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Authorized clinic staff only
          </p>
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
