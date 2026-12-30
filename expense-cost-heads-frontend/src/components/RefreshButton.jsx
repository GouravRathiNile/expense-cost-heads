import { LuRefreshCw } from 'react-icons/lu'

/** Replaces mobile pull-to-refresh. Spins while `loading`. size: 'md' (36px, page header) | 'sm' (34px, toolbar – same height as the tabs / search). */
export default function RefreshButton({ onClick, loading = false, title = 'Refresh', size = 'md' }) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={loading}
      className={`inline-flex ${size === 'sm' ? 'h-[34px] w-[34px]' : 'h-9 w-9'} shrink-0 items-center justify-center rounded-full border border-borderStrong bg-transparent text-subtle hover:border-textPlaceholder hover:bg-mutedFill hover:text-text disabled:opacity-60`}
    >
      <LuRefreshCw size={size === 'sm' ? 15 : 17} className={loading ? 'animate-spin' : ''} />
    </button>
  )
}
