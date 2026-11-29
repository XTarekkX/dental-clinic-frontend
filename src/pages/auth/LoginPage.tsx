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

const CLINIC_LOGO = '/clinic-logo.png'

/* ---------------------------------------------------------------------------
   Showcase panel (left column) — decorative only, hidden below lg
   --------------------------------------------------------------------------- */

const BUBBLES = [
  { size: 'h-4 w-4', left: 'left-[12%]', duration: '9s', delay: '0s' },
  { size: 'h-9 w-9', left: 'left-[28%]', duration: '13s', delay: '1.5s' },
  { size: 'h-3 w-3', left: 'left-[48%]', duration: '8s', delay: '3s' },
  { size: 'h-12 w-12', left: 'left-[68%]', duration: '15s', delay: '0.8s' },
  { size: 'h-5 w-5', left: 'left-[84%]', duration: '10s', delay: '4.2s' },
  { size: 'h-16 w-16', left: 'left-[20%]', duration: '17s', delay: '5s' },
  { size: 'h-6 w-6', left: 'left-[58%]', duration: '11s', delay: '2.2s' },
  { size: 'h-8 w-8', left: 'left-[38%]', duration: '12.5s', delay: '6.8s' },
  { size: 'h-4 w-4', left: 'left-[76%]', duration: '9.5s', delay: '7.5s' },
  { size: 'h-10 w-10', left: 'left-[8%]', duration: '14s', delay: '8.5s' },
]

function ClinicShowcase() {
  return (
    <section
      aria-hidden="true"
      className="relative hidden overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-navy-800 p-10 text-white lg:col-span-5 lg:flex lg:flex-col lg:justify-between"
      data-purpose="brand-showcase"
    >
      <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 animate-float-orb-1 rounded-full hero-glow-blob" />
      <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 animate-float-orb-2 rounded-full hero-glow-blob" />

      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {BUBBLES.map((bubble, index) => (
          <span
            key={index}
            className={`bubble ${bubble.size} ${bubble.left}`}
            style={{
              animationDuration: bubble.duration,
              animationDelay: bubble.delay,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 motion-fade-up delay-200">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-teal-100 shadow-sm backdrop-blur-md">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-300" />
          Secure Clinic Platform
        </span>

        <h2 className="mt-8 font-heading text-3xl font-bold leading-snug tracking-tight text-white">
          <span className="text-brand-300">Dental Care</span> Management
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Comprehensive clinic operations — manage patient records, appointments,
          billing, expenses, and clinical reports all in one unified platform.
        </p>
      </div>

      <div className="relative z-10 my-8 space-y-3.5 motion-fade-up delay-300">
        <div className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-md transition-all duration-300 hover:translate-x-1 hover:border-white/20 hover:bg-white/10">
          <span className="shrink-0 rounded-xl bg-brand-500/20 p-2 text-brand-300">
            <CalendarCheck2 className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-semibold text-white">Smart Patient Flow</p>
            <p className="text-[11px] text-slate-300">
              Automated queue, procedure timelines &amp; instant billing.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-slate-300 motion-fade-up delay-400">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-brand-400/30 bg-brand-400/20 font-bold text-brand-300 shadow-inner">
            TF
          </span>
          <span>
            <span className="block font-semibold text-white">Dr. Tarek Fahmy</span>
            <span className="text-[11px] text-brand-200">
              Consultant Oral Surgeon
            </span>
          </span>
        </div>
        <span className="rounded bg-white/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-teal-200">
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
    <div className="diamond-pattern flex min-h-screen flex-col justify-between font-sans text-slate-800 antialiased selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <header className="flex w-full items-center justify-between px-6 py-4 motion-fade-up md:px-12">
        <div className="group flex items-center gap-3">
          <img
            alt="Dr. Tarek Fahmy Dental Clinic Logo"
            className="h-11 w-auto rounded-md object-contain drop-shadow-sm transition-transform duration-300 group-hover:scale-105"
            data-purpose="header-brand-logo"
            src={CLINIC_LOGO}
          />
          <div className="hidden sm:block">
            <h1 className="font-heading text-sm font-extrabold uppercase leading-none tracking-wider text-slate-900">
              Dr. Tarek Fahmy
            </h1>
            <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">
              Dental Clinic
            </p>
          </div>
        </div>
      </header>

      {/* Main card */}
      <main className="flex flex-grow items-center justify-center p-4 sm:p-6 lg:p-8">
        <div
          className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-premium lg:min-h-[600px] lg:grid-cols-12 motion-fade-up delay-100"
          data-purpose="login-card"
        >
          <ClinicShowcase />

          {/* Right column: login form */}
          <section
            className="flex flex-col justify-center bg-white p-8 sm:p-12 lg:col-span-7 lg:p-14"
            data-purpose="login-form-container"
          >
            <div className="mb-8 flex flex-col items-center text-center motion-fade-up delay-100 sm:items-start sm:text-left">
              <div className="group mb-4 flex cursor-default items-center gap-3.5">
                <img
                  alt="Dr. Tarek Fahmy Dental Clinic"
                  className="h-16 w-14 rounded-xl border border-slate-100 bg-slate-50 p-1 object-contain shadow-sm transition-transform duration-300 group-hover:scale-105"
                  data-purpose="form-clinic-logo"
                  src={CLINIC_LOGO}
                />
                <div className="text-left">
                  <span className="block text-[11px] font-bold uppercase tracking-widest text-brand-600">
                    Staff &amp; Practitioner Portal
                  </span>
                  <h2 className="font-heading text-2xl font-bold leading-tight text-slate-900">
                    Welcome Back
                  </h2>
                </div>
              </div>
              <p className="max-w-md text-sm text-slate-500">
                Sign in to access patient charts, schedules, digital billing, and
                clinical laboratory orders.
              </p>
            </div>

            <form
              className="space-y-4 motion-fade-up delay-200"
              method="POST"
              onSubmit={handleSubmit(onSubmit)}
            >
              {/* Username */}
              <div data-purpose="username-input-group">
                <label
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  htmlFor="username"
                >
                  Username or Medical ID
                </label>
                <div className="group relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 transition-colors duration-200 group-focus-within:text-brand-600">
                    <UserRound className="h-5 w-5" />
                  </span>
                  <input
                    aria-describedby={usernameError ? 'username-error' : undefined}
                    aria-invalid={usernameError ? true : undefined}
                    autoComplete="username"
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-4 text-sm text-slate-800 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:bg-slate-50 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    id="username"
                    placeholder="e.g. dr.tarek or medical-id"
                    type="text"
                    {...register('username')}
                  />
                </div>
                {usernameError && (
                  <p
                    className="mt-1.5 text-xs font-medium text-red-600"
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
                  className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-700"
                  htmlFor="password"
                >
                  Password
                </label>
                <div className="group relative">
                  <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400 transition-colors duration-200 group-focus-within:text-brand-600">
                    <LockKeyhole className="h-5 w-5" />
                  </span>
                  <input
                    aria-describedby={passwordError ? 'password-error' : undefined}
                    aria-invalid={passwordError ? true : undefined}
                    autoComplete="current-password"
                    className="block w-full rounded-xl border border-slate-200 bg-slate-50/50 py-3 pl-11 pr-11 text-sm text-slate-800 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:bg-slate-50 focus:bg-white focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    id="password"
                    placeholder="••••••••••••"
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                  />
                  <button
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 transition-colors duration-200 hover:text-brand-600 focus:outline-none focus-visible:text-brand-600"
                    id="togglePasswordBtn"
                    onClick={() => setShowPassword((visible) => !visible)}
                    type="button"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 transition-transform duration-200 active:scale-90" />
                    ) : (
                      <Eye className="h-5 w-5 transition-transform duration-200 active:scale-90" />
                    )}
                  </button>
                </div>
                {passwordError && (
                  <p
                    className="mt-1.5 text-xs font-medium text-red-600"
                    id="password-error"
                    role="alert"
                  >
                    {passwordError}
                  </p>
                )}
              </div>

              {/* Options */}
              <div className="flex items-center justify-between pt-1">
                <label
                  className="group flex cursor-pointer select-none items-center gap-2"
                  htmlFor="remember_me"
                >
                  <input
                    className="h-4 w-4 cursor-pointer rounded border-slate-300 text-brand-600 transition-all duration-200 focus:ring-brand-500"
                    id="remember_me"
                    type="checkbox"
                    {...register('rememberMe')}
                  />
                  <span className="text-xs text-slate-600 transition-colors duration-200 group-hover:text-slate-900">
                    Remember on this workstation
                  </span>
                </label>
                <span className="hidden text-[11px] text-slate-400 sm:inline-block">
                  Auth session: 8 hrs
                </span>
              </div>

              {/* Submit */}
              <button
                className="btn-shimmer mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-teal-600 to-brand-700 px-6 py-3.5 text-sm font-semibold text-white shadow-glow-teal transition-all duration-200 hover:-translate-y-0.5 hover:from-brand-700 hover:to-teal-800 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 active:translate-y-0 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                disabled={isSubmitting}
                id="submitLoginBtn"
                type="submit"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to Clinic Portal</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Security assurance */}
            <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-6 text-[11px] text-slate-400 motion-fade-up delay-300">
              <span className="flex items-center gap-1.5 transition-colors hover:text-slate-600">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                256-Bit Encrypted Healthcare Node
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-brand-600" />
                Authorized staff only
              </span>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="z-10 w-full py-4 text-center text-xs text-slate-500 motion-fade-up delay-500">
        <p>
          © <span id="year">{new Date().getFullYear()}</span>{' '}
          <strong className="text-slate-700">
            Dr. Tarek Fahmy Dental Clinic
          </strong>
          . All rights reserved. Precision Dental Systems.
        </p>
      </footer>
    </div>
  )
}
