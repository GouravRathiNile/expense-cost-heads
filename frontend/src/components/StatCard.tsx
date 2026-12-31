import type { IconType } from 'react-icons'

const TONES = {
  brand: { bar: 'bg-brandText', tile: 'bg-brand50 text-brandText' },
  info: { bar: 'bg-info', tile: 'bg-infoBg text-info' },
  violet: { bar: 'bg-violet', tile: 'bg-violetBg text-violet' },
}

interface Props {
  icon: IconType
  label: string
  value: string
  hint: string
  tone: keyof typeof TONES
}

/** Summary number card: colour bar on the left, icon tile, big number. */
export default function StatCard({ icon: Icon, label, value, hint, tone }: Props) {
  return (
    <div className="card relative flex items-center gap-4 overflow-hidden py-4 pl-[21px] pr-[18px]">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 ${TONES[tone].bar}`} />
      <span className={`flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-panel ${TONES[tone].tile}`}>
        <Icon size={21} />
      </span>
      <div className="min-w-0">
        <p className="text-[32px] font-bold leading-none tracking-[-0.02em] tabular-nums">{value}</p>
        <p className="mt-1.5 font-semibold text-ink2">{label}</p>
        <p className="truncate text-xs text-muted">{hint}</p>
      </div>
    </div>
  )
}
