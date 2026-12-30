import Link from 'next/link'
import type { CSSProperties } from 'react'
import { LuArrowUpRight } from 'react-icons/lu'
import { type AppModule, MODULES, toneStyle } from '../lib/modules'

function ModuleCard({ module: m }: { module: AppModule }) {
  const Icon = m.icon
  const tone = toneStyle(m.tone)
  return (
    <Link
      href={m.path}
      style={{ '--tone': tone.color } as CSSProperties} // module colour for hover border, title, arrow
      className="group relative flex items-center gap-3 overflow-hidden rounded-2xl border border-borderSoft bg-surface p-3.5 text-left shadow-card transition-all duration-200 hover:-translate-y-1 hover:border-[var(--tone)] hover:shadow-elevated focus-visible:border-[var(--tone)] focus-visible:outline-none"
    >
      {/* module-colour bar slides in on the left on hover */}
      <span className="absolute inset-y-0 left-0 w-1 origin-left scale-x-0 transition-transform duration-200 group-hover:scale-x-100" style={{ backgroundColor: tone.color }} />
      <Icon size={24} className="shrink-0 transition-transform duration-200 group-hover:scale-110" style={{ color: tone.color }} />
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className="truncate text-base font-bold tracking-tight text-textStrong transition-colors group-hover:text-[var(--tone)]">{m.label}</span>
      </span>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mutedFill text-muted transition-all duration-200 group-hover:rotate-45 group-hover:bg-[var(--tone)] group-hover:text-onAccent">
        <LuArrowUpRight size={16} />
      </span>
    </Link>
  )
}

/** Home page: one tile per module. */
export default function HomeModules() {
  return (
    <div>
      <div className="mb-5">
        <h1 className="text-xl font-extrabold tracking-tight text-textStrong">Modules</h1>
        <p className="text-sm text-subtle">Open a module to get started</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MODULES.map((m) => (
          <ModuleCard key={m.key} module={m} />
        ))}
      </div>
    </div>
  )
}
