import dayjs from 'dayjs'

const F = 'YYYY-MM-DD'

/** Default quick ranges. Each: { key, label, range: () => ({ startDate, endDate }) } (YYYY-MM-DD). */
export const DEFAULT_RANGE_PRESETS = [
  { key: 'today', label: 'Today', range: () => ({ startDate: dayjs().format(F), endDate: dayjs().format(F) }) },
  {
    key: 'yesterday',
    label: 'Yesterday',
    range: () => {
      const y = dayjs().subtract(1, 'day').format(F)
      return { startDate: y, endDate: y }
    },
  },
  { key: 'last7', label: 'Last 7 days', range: () => ({ startDate: dayjs().subtract(6, 'day').format(F), endDate: dayjs().format(F) }) },
  { key: 'month', label: 'This month', range: () => ({ startDate: dayjs().startOf('month').format(F), endDate: dayjs().format(F) }) },
  {
    key: 'lastMonth',
    label: 'Last month',
    range: () => {
      const m = dayjs().subtract(1, 'month')
      return { startDate: m.startOf('month').format(F), endDate: m.endOf('month').format(F) }
    },
  },
  { key: 'year', label: 'This year', range: () => ({ startDate: dayjs().startOf('year').format(F), endDate: dayjs().format(F) }) },
]

/** Which preset (if any) matches a range – used for the button label and the highlighted preset. */
export const matchPreset = (presets, startDate, endDate) => presets.find((p) => {
  const r = p.range()
  return r.startDate === startDate && r.endDate === endDate
})

const span = (start, end) => ({ startDate: start.format(F), endDate: end.format(F) })

/** Forward-looking ranges (e.g. AMC end / renewal due dates). */
export const UPCOMING_RANGE_PRESETS = [
  { key: 'thisMonth', label: 'This month', range: () => span(dayjs().startOf('month'), dayjs().endOf('month')) },
  { key: 'next30', label: 'Next 30 days', range: () => span(dayjs(), dayjs().add(29, 'day')) },
  { key: 'next90', label: 'Next 3 months', range: () => span(dayjs(), dayjs().add(3, 'month')) },
  { key: 'thisYear', label: 'This year', range: () => span(dayjs().startOf('year'), dayjs().endOf('year')) },
  { key: 'nextYear', label: 'Next year', range: () => span(dayjs().add(1, 'year').startOf('year'), dayjs().add(1, 'year').endOf('year')) },
  { key: 'last90', label: 'Last 3 months', range: () => span(dayjs().subtract(3, 'month'), dayjs()) },
]
