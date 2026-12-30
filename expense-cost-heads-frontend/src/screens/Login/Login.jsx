import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { LuChartColumn, LuCircleAlert, LuEye, LuEyeOff, LuLock, LuMessageSquareText, LuMoon, LuShieldCheck, LuSun, LuUser } from 'react-icons/lu'
import Button from '../../components/Button'
import BrandMark from '../../components/BrandMark'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

const FEATURES = [
  { icon: LuChartColumn, title: 'Live reports', text: 'Hotel-wise numbers for any day, week or month.' },
  { icon: LuMessageSquareText, title: 'Guest feedback', text: 'Collect, review and share restaurant feedback.' },
  { icon: LuShieldCheck, title: 'Role-based access', text: 'Everyone sees exactly what their role allows.' },
]

function Field({ label, icon: Icon, error, right, inputProps }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-textStrong">{label}</span>
      <span
        className={`flex min-h-[44px] items-center gap-2.5 rounded-xl border bg-background px-3 transition-colors hover:border-borderStrong focus-within:!border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-[var(--c-primarySoft)] ${
          error ? 'border-error' : 'border-border'
        }`}
      >
        <Icon size={18} className="shrink-0 text-subtle" />
        <input className="h-11 w-full bg-transparent text-sm text-text outline-none placeholder:text-muted" {...inputProps} />
        {right}
      </span>
      {error && <span className="mt-1 block text-xs font-medium text-error">{error}</span>}
    </label>
  )
}

export default function Login() {
  const { login } = useAuth()
  const { isDark, toggle } = useTheme()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [submitError, setSubmitError] = useState('')
  // No validation for now: Sign in always goes to Home. TODO: API – add validation with the real login.
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({ defaultValues: { username: '', password: '', remember: true } })

  const onSubmit = async (values) => {
    setSubmitError('')
    try {
      const user = await login(values)
      toast.success(`Welcome, ${user.FullName}`)
      navigate('/', { replace: true })
    } catch (err) {
      setSubmitError(err?.message || 'Sign in failed. Please try again.')
    }
  }

  return (
    <div className="flex min-h-full bg-background">
      {/* Brand panel (desktop) */}
      <aside className="relative hidden w-[46%] max-w-[640px] flex-col justify-between overflow-hidden bg-sidebarBg p-12 text-sidebarFg lg:flex">
        <span className="pointer-events-none absolute -left-24 top-1/3 h-[420px] w-[420px] rounded-full bg-primary opacity-40 blur-[120px]" />
        <span className="pointer-events-none absolute -bottom-32 right-0 h-[320px] w-[320px] rounded-full bg-primary opacity-30 blur-[110px]" />

        <div className="relative flex items-center gap-3">
          <BrandMark size={44} />
          <span className="text-xl font-bold tracking-tight">Baikalsphere</span>
        </div>

        <div className="relative max-w-md">
          <span className="mb-5 block h-[3px] w-9 rounded-full bg-brandGold" />
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-sidebarFg">
            Your hotel operations, <span className="text-brandGold">in one place.</span>
          </h1>
          <p className="mt-4 text-base text-sidebarDim">Reports, approvals and guest feedback for every property — on the web and on the go.</p>

          <ul className="mt-10 space-y-5">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sidebarBorder bg-sidebarAccent">
                  <Icon size={18} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-sidebarFg">{title}</span>
                  <span className="block text-sm text-sidebarMuted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-sidebarFooter">© {new Date().getFullYear()} Baikalsphere · v1.0.0</p>
      </aside>

      {/* Form */}
      <main className="relative flex flex-1 items-center justify-center px-5 py-12">
        <button
          type="button"
          onClick={toggle}
          aria-label={isDark ? 'Light mode' : 'Dark mode'}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-xl border border-borderStrong bg-surface text-subtle hover:text-text"
        >
          {isDark ? <LuSun size={17} /> : <LuMoon size={17} />}
        </button>

        <div className="w-full max-w-[400px]">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <BrandMark size={40} />
            <span className="text-lg font-bold tracking-tight text-textStrong">Baikalsphere</span>
          </div>

          <h2 className="text-2xl font-extrabold tracking-tight text-textStrong">Welcome back</h2>
          <p className="mt-1 text-sm text-subtle">Sign in to continue to your workspace.</p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-4 rounded-sheet bg-surface p-6 shadow-card">
            {submitError && (
              <div role="alert" className="flex items-center gap-2.5 rounded-2xl bg-errorSoft px-3 py-2.5 text-sm text-error">
                <LuCircleAlert size={18} className="shrink-0" />
                {submitError}
              </div>
            )}

            <Field
              label="Username"
              icon={LuUser}
              inputProps={{
                autoComplete: 'username',
                autoFocus: true,
                placeholder: 'Enter your username',
                ...register('username'),
              }}
            />
            <Field
              label="Password"
              icon={LuLock}
              inputProps={{
                type: showPassword ? 'text' : 'password',
                autoComplete: 'current-password',
                placeholder: 'Enter your password',
                ...register('password'),
              }}
              right={
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="rounded-lg p-1 text-subtle hover:text-text"
                >
                  {showPassword ? <LuEyeOff size={17} /> : <LuEye size={17} />}
                </button>
              }
            />

            <div className="flex items-center justify-between gap-3">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-text">
                <input type="checkbox" className="h-4 w-4 rounded accent-[var(--c-primary)]" {...register('remember')} />
                Remember me
              </label>
              <button type="button" onClick={() => toast('Please contact your administrator to reset your password.')} className="text-sm font-semibold text-primary hover:underline">
                Forgot password?
              </button>
            </div>

            <Button type="submit" block loading={isSubmitting}>
              Sign in
            </Button>
          </form>

        </div>
      </main>
    </div>
  )
}
