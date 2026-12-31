import Link from 'next/link'
import { LuArrowRight } from 'react-icons/lu'
import { MODULES } from '../lib/modules'
import PageHeader from './PageHeader'

/** Home page: one card per module. */
export default function HomeModules() {
  return (
    <>
      <PageHeader title="Home" subtitle="Open a module to get started" />
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MODULES.map(({ key, path, label, description, icon: Icon }) => (
          <Link key={key} href={path} className="card group relative flex flex-col gap-3.5 overflow-hidden py-4 pl-[21px] pr-[18px] transition hover:-translate-y-px hover:border-line2 hover:shadow-2">
            <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-brandText" />
            <span className="flex items-start justify-between">
              <span className="flex h-[42px] w-[42px] items-center justify-center rounded-panel bg-brand50 text-brandText">
                <Icon size={21} />
              </span>
              <LuArrowRight size={16} className="text-faint transition group-hover:translate-x-0.5 group-hover:text-brandText" />
            </span>
            <span>
              <span className="block text-lg font-semibold">{label}</span>
              <span className="block text-xs text-muted">{description}</span>
            </span>
          </Link>
        ))}
      </div>
    </>
  )
}
