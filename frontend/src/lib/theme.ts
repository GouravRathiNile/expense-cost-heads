// Colours (light + dark) as CSS variables (--c-<token>). Tailwind classes use the token names: bg-surface, text-muted …
// Because they are variables, opacity modifiers (bg-brand/50) do NOT work: add a token instead.
// The light values are those of the Term Sheet design system. It has no dark mode, so the dark ones are ours.
// tailwind.config.ts imports COLORS and SHADOWS from here, so keep this file free of imports.

const LIGHT = {
  page: '#F5F7F9',
  surface: '#FFFFFF',
  surface2: '#F3F4F6', // table header, side panels, read-only inputs
  rowHover: '#FAFBFF',
  bar: 'rgba(255, 255, 255, 0.88)', // top bar (blurred)
  hairline: 'rgba(0, 0, 0, 0.05)', // card border
  line: '#E5E7EB',
  line2: '#D1D4DC', // input and button borders
  lineHover: '#B8C2D3',

  ink: '#212A36',
  ink2: '#394556',
  muted: '#627084',
  faint: '#929CAA',

  brand: '#263C5A', // fills
  brandHover: '#1D2E44',
  brandText: '#263C5A', // links, icons, focus
  brand50: '#E2E9F3',
  brand100: '#C9D7E8',
  focus: 'rgba(27, 46, 84, 0.16)',
  onFill: '#FFFFFF',
  // Only for: active menu item, bar before a card title, label under the product name.
  gold: '#CC8A0F',

  navy: '#121926',
  navy2: '#1E293E',
  navyLine: 'rgba(255, 255, 255, 0.07)',
  navyText: '#CBD5E1',
  navyMuted: '#8494AB',
  scrim: 'rgba(15, 23, 42, 0.5)',

  warn: '#8B4818',
  warnBg: 'rgba(232, 143, 48, 0.18)',
  bad: '#C32232',
  badFill: '#C32232',
  badFillHover: '#991B1B',
  badBg: 'rgba(221, 60, 77, 0.14)',
  info: '#1F5CAD',
  infoBg: 'rgba(34, 104, 195, 0.14)',
  violet: '#6D28D9',
  violetBg: '#EDE9FE',
  noticeBad: '#FEF2F2',
  noticeBadLine: '#FECACA',
  noticeBadText: '#7F1D1D',

  toast: '#0F172A',
}

const DARK: typeof LIGHT = {
  page: '#0F141F',
  surface: '#161D2B',
  surface2: '#1E2636',
  rowHover: '#1A2232',
  bar: 'rgba(22, 29, 43, 0.88)',
  hairline: 'rgba(255, 255, 255, 0.07)',
  line: '#293245',
  line2: '#394560',
  lineHover: '#536180',

  ink: '#F0F2F4',
  ink2: '#CDD4DF',
  muted: '#9DA8B9',
  faint: '#7C889C',

  brand: '#446CA2',
  brandHover: '#507BB5',
  brandText: '#9DBCE4',
  brand50: '#22324B',
  brand100: '#30476A',
  focus: 'rgba(125, 165, 220, 0.28)',
  onFill: '#FFFFFF',
  gold: '#F29E0D',

  navy: '#090D16',
  navy2: '#1A2232',
  navyLine: 'rgba(255, 255, 255, 0.07)',
  navyText: '#CBD5E1',
  navyMuted: '#8494AB',
  scrim: 'rgba(0, 0, 0, 0.6)',

  warn: '#F5B36B',
  warnBg: 'rgba(245, 156, 61, 0.18)',
  bad: '#F28B96',
  badFill: '#C83546',
  badFillHover: '#B02A3A',
  badBg: 'rgba(221, 60, 76, 0.18)',
  info: '#7FB0F5',
  infoBg: 'rgba(76, 147, 240, 0.18)',
  violet: '#B9A2FB',
  violetBg: 'rgba(167, 139, 250, 0.18)',
  noticeBad: '#321B24',
  noticeBadLine: '#6B2B38',
  noticeBadText: '#F9C6CC',

  toast: '#2A3448',
}

const shadows = (rgb: string, k: number) => ({
  shadow1: `0 1px 3px 0 rgba(${rgb}, ${0.06 * k}), 0 1px 2px -1px rgba(${rgb}, ${0.06 * k})`,
  shadow2: `0 10px 30px -10px rgba(${rgb}, ${0.15 * k})`,
  shadow3: `0 18px 48px -12px rgba(${rgb}, ${0.28 * k})`,
})

/** { token: 'var(--c-token)' }: works in light and dark. */
export const COLORS: Record<string, string> = Object.fromEntries(Object.keys(LIGHT).map((k) => [k, `var(--c-${k})`]))

/** 1 = cards and buttons, 2 = lifted card, 3 = menus and dropdowns. */
export const SHADOWS = { 1: 'var(--c-shadow1)', 2: 'var(--c-shadow2)', 3: 'var(--c-shadow3)' }

const cssVars = (palette: Record<string, string>) =>
  Object.entries(palette)
    .map(([k, v]) => `--c-${k}:${v}`)
    .join(';')

/** Both palettes as CSS, put in <head> by app/layout.tsx. The `dark` class on <html> picks the dark one. */
export const THEME_CSS =
  `:root{color-scheme:light;${cssVars({ ...LIGHT, ...shadows('33, 42, 54', 1) })}}` + `:root.dark{color-scheme:dark;${cssVars({ ...DARK, ...shadows('0, 0, 0', 2) })}}`

export const THEME_KEY = 'baikalsphere.themeMode'

/** Runs before the first paint, so a dark-mode user never sees a light flash. */
export const THEME_SCRIPT = `try{if(localStorage.getItem('${THEME_KEY}')==='dark')document.documentElement.classList.add('dark')}catch{}`
