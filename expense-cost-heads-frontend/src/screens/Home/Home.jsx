import { useNavigate } from 'react-router-dom'
import { LuArrowUpRight } from 'react-icons/lu'
import { NoData } from '../../components'
import { useAuth } from '../../context/AuthContext'
import useBadgeCounts from '../../hooks/useBadgeCounts'
import { MODULES, resolveModulePath, toneStyle } from '../Modules/modulesList'

// What the count means, per badge key – the pill shows only the number; this is its tooltip ("4 pending").
const BADGE_TEXT = { AMC_Renewal: 'pending', GuestGlitch: 'open', GuestMetReport: 'today', CompRoom: 'pending', IncidentReport: 'this week', CreditApplication: 'pending' }

function ModuleCard({ module: m, badge, onOpen }) {
  const Icon = m.icon
  const tone = toneStyle(m.tone)
  return (
    <button
      type="button"
      onClick={onOpen}
      style={{ '--tone': tone.color }} // module colour for hover border, title, arrow
      className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-borderSoft bg-surface p-3.5 text-left shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-[var(--tone)] hover:shadow-elevated focus-visible:border-[var(--tone)] focus-visible:outline-none"
    >
      {/* module-colour bar slides in on the left on hover */}
      <span className="absolute inset-y-0 left-0 w-1 origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100" style={{ backgroundColor: tone.color }} />
      <Icon size={24} className="shrink-0 transition-transform duration-200 group-hover:scale-110" style={{ color: tone.color }} />
      {/* Name with the count pill right next to it (same line) */}
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className="truncate text-base font-bold tracking-tight text-textStrong transition-colors group-hover:text-[var(--tone)]">{m.label}</span>
        {badge > 0 && (
          <span
            title={`${badge} ${BADGE_TEXT[m.badgeKey] || 'new'}`}
            className="inline-flex h-5 min-w-[22px] shrink-0 items-center justify-center rounded-full border border-errorBorder bg-errorSoft px-1.5 text-xs font-bold text-error tabular-nums"
          >
            {badge > 99 ? '99+' : badge}
          </span>
        )}
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mutedFill text-muted transition-all duration-200 group-hover:rotate-45 group-hover:bg-[var(--tone)] group-hover:text-onAccent">
        <LuArrowUpRight size={16} />
      </span>
    </button>
  )
}

export default function Home() {
  const { userInfo } = useAuth()
  const badges = useBadgeCounts()
  const navigate = useNavigate()

  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-extrabold tracking-tight text-textStrong">Modules</h1>
        <p className="text-sm text-subtle">{userInfo.Organization_name} · Open a module to get started</p>
      </div>

      {MODULES.length === 0 ? (
        <NoData text="No modules yet" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {MODULES.map((m) => (
            <ModuleCard
              key={m.key}
              module={m}
              badge={m.badgeKey ? badges[m.badgeKey] : 0}
              onOpen={() => navigate(resolveModulePath(m, userInfo))}
            />
          ))}
        </div>
      )}
    </div>
  )
}
