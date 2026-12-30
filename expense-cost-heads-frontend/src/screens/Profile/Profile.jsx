import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { LuChevronDown, LuLogOut, LuMonitor, LuMoon, LuSun } from 'react-icons/lu'
import { Card, ConfirmDialog, SegmentTabs, Tag } from '../../components'
import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'
import { CORPORATE_ORG_ID, DEPARTMENTS, HOTEL_ORG_ID, USER_TYPES } from '../../services/Auth/auth'
import { isEmpty } from '../../theme/theme'

const THEME_OPTIONS = [
  { key: 'light', label: 'Light', icon: LuSun },
  { key: 'dark', label: 'Dark', icon: LuMoon },
  { key: 'system', label: 'System', icon: LuMonitor },
]

const show = (v) => (isEmpty(v) ? 'N/A' : v)

/** Small uppercase label + value (account details grid). */
function Field({ label, value }) {
  return (
    <div className="min-w-0 px-5 py-3">
      <dt className="text-2xs font-semibold uppercase tracking-[0.06em] text-muted">{label}</dt>
      <dd className="mt-0.5 truncate text-sm font-semibold text-textStrong">{show(value)}</dd>
    </div>
  )
}

/** Settings line: title + hint on the left, control on the right. */
function SettingRow({ title, hint, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-textStrong">{title}</p>
        {hint && <p className="text-xs text-subtle">{hint}</p>}
      </div>
      {children}
    </div>
  )
}

function DevSelect({ label, value, onChange, options }) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span className="text-subtle">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-8 w-40 rounded-lg border border-border bg-background px-2 text-xs text-text outline-none hover:border-borderStrong focus:border-primary focus:bg-surface"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default function Profile() {
  const { userInfo, canShare, isCorporate, logout, updateUser, resetUser } = useAuth()
  const { mode, setMode } = useTheme()
  const navigate = useNavigate()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const initials = userInfo.FullName.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
  const accountType = isCorporate ? 'Corporate' : 'Hotel'

  const doLogout = () => {
    logout()
    toast.success('Signed out')
    navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4">
      {/* Identity + account details */}
      <Card padded="none" className="overflow-hidden">
        <div className="flex flex-wrap items-center gap-4 px-5 py-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-primaryFg">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold tracking-tight text-textStrong">{userInfo.FullName}</h1>
            <p className="truncate text-sm text-subtle">
              {userInfo.Department_Name} · {userInfo.Organization_name}
            </p>
          </div>
          <div className="flex gap-2">
            <Tag label={userInfo.UserType} variant="primary" />
            <Tag label={accountType} variant="info" />
          </div>
        </div>

        <dl className="grid grid-cols-2 border-t border-borderSoft bg-background sm:grid-cols-3">
          <Field label="Full name" value={userInfo.FullName} />
          <Field label="User ID" value={userInfo.UserID} />
          <Field label="Role" value={userInfo.UserType} />
          <Field label="Department" value={userInfo.Department_Name} />
          <Field label="Property" value={userInfo.Organization_name} />
          <Field label="Organization ID" value={userInfo.OrganizationID} />
        </dl>
      </Card>

      {/* Preferences & access */}
      <Card padded="none" className="divide-y divide-borderSoft overflow-hidden">
        <SettingRow title="Appearance" hint="Light, dark or follow your system">
          <SegmentTabs items={THEME_OPTIONS} value={mode} onChange={setMode} label="Theme" />
        </SettingRow>
        <SettingRow title="Share reports" hint="Share screenshots and PDFs from modules">
          <Tag label={canShare ? 'Allowed' : 'Not allowed'} variant={canShare ? 'success' : 'neutral'} dot />
        </SettingRow>
        <SettingRow title="Sign out" hint="You will need to sign in again">
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-errorBorder bg-errorSoft px-3 py-1.5 text-xs font-semibold text-error transition-colors hover:border-error"
          >
            <LuLogOut size={14} />
            Sign out
          </button>
        </SettingRow>
      </Card>

      {import.meta.env.DEV && (
        <details className="group rounded-2xl border border-dashed border-borderStrong bg-surface">
          <summary className="flex cursor-pointer list-none items-center justify-between px-5 py-3 text-sm font-semibold text-subtle">
            Developer options <span className="text-xs font-normal">(npm run dev only)</span>
            <LuChevronDown size={16} className="ml-auto transition-transform group-open:rotate-180" />
          </summary>
          <div className="space-y-2.5 border-t border-borderSoft px-5 py-4">
            <DevSelect
              label="Organization"
              value={String(userInfo.OrganizationID)}
              onChange={(v) => updateUser({ OrganizationID: v })}
              options={[
                { value: CORPORATE_ORG_ID, label: '3 · Corporate' },
                { value: HOTEL_ORG_ID, label: '5 · Hotel' },
              ]}
            />
            <DevSelect
              label="IsCanShare"
              value={String(userInfo.IsCanShare)}
              onChange={(v) => updateUser({ IsCanShare: Number(v) })}
              options={[
                { value: '1', label: '1 · Can share' },
                { value: '0', label: '0 · No share' },
              ]}
            />
            <DevSelect label="UserType" value={userInfo.UserType} onChange={(v) => updateUser({ UserType: v })} options={USER_TYPES.map((t) => ({ value: t, label: t }))} />
            <DevSelect
              label="Department"
              value={userInfo.Department_Name}
              onChange={(v) => updateUser({ Department_Name: v })}
              options={DEPARTMENTS.map((t) => ({ value: t, label: t }))}
            />
            <button type="button" onClick={resetUser} className="text-xs font-semibold text-primary hover:underline">
              Reset to default user
            </button>
          </div>
        </details>
      )}

      <ConfirmDialog
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={doLogout}
        danger
        title="Sign out?"
        message="You will need to sign in again to continue."
        confirmText="Sign out"
      />
    </div>
  )
}
