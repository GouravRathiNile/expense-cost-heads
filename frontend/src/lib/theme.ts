// Colours (light + dark) as CSS variables (--c-<token>). Tailwind classes use the token names: bg-surface, text-subtle …
// Because they are variables, opacity modifiers (bg-primary/50) do NOT work: use a *Soft token.
// tailwind.config.ts imports COLORS and SHADOWS from here, so keep this file free of imports.

export const LIGHT = {
  primary: '#1C3B80',
  primaryFg: '#FFFFFF',
  accent: '#DCE5F0',
  accentFg: '#25405E',
  brandGold: '#CC8B14',

  background: '#F4F6FA',
  surface: '#FFFFFF',
  mutedFill: '#F2F3F5',
  scrim: 'rgba(18, 26, 38, 0.52)',
  iconChip: 'rgba(255, 255, 255, 0.6)',
  skeleton: '#DFE3EB',
  overlaySoft: 'rgba(37, 64, 94, 0.07)',
  overlayBorder: 'rgba(37, 64, 94, 0.12)',
  onAccent: '#FFFFFF',
  onPrimaryOverlay: 'rgba(255, 255, 255, 0.22)',
  onDarkFill: 'rgba(255, 255, 255, 0.14)',
  onDarkBorder: 'rgba(255, 255, 255, 0.10)',
  mediaBackdrop: '#0B0F16',
  mediaBadge: 'rgba(27, 42, 68, 0.82)',

  text: '#21262F',
  textStrong: '#1D2433',
  textMuted: '#677183',
  textSecondary: '#64748B',
  textPlaceholder: '#9CA3AF',

  border: '#E7EAF0',
  borderSoft: '#EEF1F6',
  borderStrong: '#D7DEE8',

  shadowTint: '#1B2A44',

  success: '#29A352',
  warning: '#E8893A',
  error: '#DE4A5C',
  info: '#2367C2',

  successSoft: 'rgba(41, 163, 82, 0.12)',
  successBorder: 'rgba(41, 163, 82, 0.30)',
  warningSoft: 'rgba(232, 137, 58, 0.12)',
  warningBorder: 'rgba(232, 137, 58, 0.30)',
  errorSoft: 'rgba(222, 74, 92, 0.12)',
  errorBorder: 'rgba(222, 74, 92, 0.30)',
  infoSoft: 'rgba(35, 103, 194, 0.12)',
  infoBorder: 'rgba(35, 103, 194, 0.30)',
  primarySoft: 'rgba(37, 64, 94, 0.10)',
  primarySoftBorder: 'rgba(37, 64, 94, 0.20)',

  sidebarBg: '#121A26',
  sidebarFg: '#DCDFE5',
  sidebarAccent: '#1E2939',
  sidebarBorder: '#1E2939',
  sidebarMuted: 'rgba(220, 223, 229, 0.45)',
  sidebarDim: 'rgba(220, 223, 229, 0.80)',
  sidebarFooter: 'rgba(220, 223, 229, 0.40)',

  // Segmented tabs: fill + border of the selected pill (reference look).
  tabActive: '#eaecee', // selected pill fill – a little darker than the track (mutedFill #F2F3F5)
  tabActiveBorder: '#cdd0d8',

  // Module icon palette (Home tiles / module search) – extra hues so every module gets its own colour.
  violet: '#7C3AED',
  violetSoft: 'rgba(124, 58, 237, 0.12)',
  violetBorder: 'rgba(124, 58, 237, 0.30)',
  teal: '#0F9488',
  tealSoft: 'rgba(15, 148, 136, 0.12)',
  tealBorder: 'rgba(15, 148, 136, 0.30)',
  pink: '#DB2777',
  pinkSoft: 'rgba(219, 39, 119, 0.12)',
  pinkBorder: 'rgba(219, 39, 119, 0.30)',
  cyan: '#0891B2',
  cyanSoft: 'rgba(8, 145, 178, 0.12)',
  cyanBorder: 'rgba(8, 145, 178, 0.30)',
  lime: '#5E9A0B',
  limeSoft: 'rgba(94, 154, 11, 0.12)',
  limeBorder: 'rgba(94, 154, 11, 0.30)',
  amber: '#C48A04',
  amberSoft: 'rgba(196, 138, 4, 0.12)',
  amberBorder: 'rgba(196, 138, 4, 0.30)',
  fuchsia: '#B62AC6',
  fuchsiaSoft: 'rgba(182, 42, 198, 0.12)',
  fuchsiaBorder: 'rgba(182, 42, 198, 0.30)',
}

export const DARK = {
  primary: '#446CA2',
  primaryFg: '#FFFFFF',
  accent: '#262F40',
  accentFg: '#F0F2F4',
  brandGold: '#F29E0D',

  background: '#0F141F',
  surface: '#141B29',
  mutedFill: '#222A39',
  scrim: 'rgba(0, 0, 0, 0.60)',
  iconChip: 'rgba(0, 0, 0, 0.30)',
  skeleton: '#2A3448',
  overlaySoft: 'rgba(255, 255, 255, 0.07)',
  overlayBorder: 'rgba(255, 255, 255, 0.14)',
  onAccent: '#FFFFFF',
  onPrimaryOverlay: 'rgba(255, 255, 255, 0.22)',
  onDarkFill: 'rgba(255, 255, 255, 0.14)',
  onDarkBorder: 'rgba(255, 255, 255, 0.10)',
  mediaBackdrop: '#0B0F16',
  mediaBadge: 'rgba(27, 42, 68, 0.82)',

  text: '#F0F2F4',
  textStrong: '#FFFFFF',
  textMuted: '#9DA3AF',
  textSecondary: '#A8B0C0',
  textPlaceholder: '#7C8494',

  border: '#262F40',
  borderSoft: '#1C2433',
  borderStrong: '#34405A',

  shadowTint: '#000000',

  success: '#39C66D',
  warning: '#F59C3D',
  error: '#DD3C4C',
  info: '#4C93F0',

  successSoft: 'rgba(57, 198, 109, 0.16)',
  successBorder: 'rgba(57, 198, 109, 0.35)',
  warningSoft: 'rgba(245, 156, 61, 0.16)',
  warningBorder: 'rgba(245, 156, 61, 0.35)',
  errorSoft: 'rgba(221, 60, 76, 0.16)',
  errorBorder: 'rgba(221, 60, 76, 0.35)',
  infoSoft: 'rgba(76, 147, 240, 0.16)',
  infoBorder: 'rgba(76, 147, 240, 0.35)',
  primarySoft: 'rgba(68, 108, 162, 0.18)',
  primarySoftBorder: 'rgba(68, 108, 162, 0.32)',

  sidebarBg: '#090D16',
  sidebarFg: '#E2E4E9',
  sidebarAccent: '#1A2232',
  sidebarBorder: '#1E2738',
  sidebarMuted: 'rgba(226, 228, 233, 0.45)',
  sidebarDim: 'rgba(226, 228, 233, 0.80)',
  sidebarFooter: 'rgba(226, 228, 233, 0.40)',

  // Segmented tabs: border of the selected pill (reference look).
  tabActive: '#2B3445', // selected pill fill – a little different from the track (mutedFill #222A39)
  tabActiveBorder: '#6B778E',

  // Module icon palette (Home tiles / module search) – extra hues so every module gets its own colour.
  violet: '#A78BFA',
  violetSoft: 'rgba(167, 139, 250, 0.16)',
  violetBorder: 'rgba(167, 139, 250, 0.35)',
  teal: '#2DD4BF',
  tealSoft: 'rgba(45, 212, 191, 0.16)',
  tealBorder: 'rgba(45, 212, 191, 0.35)',
  pink: '#F472B6',
  pinkSoft: 'rgba(244, 114, 182, 0.16)',
  pinkBorder: 'rgba(244, 114, 182, 0.35)',
  cyan: '#22D3EE',
  cyanSoft: 'rgba(34, 211, 238, 0.16)',
  cyanBorder: 'rgba(34, 211, 238, 0.35)',
  lime: '#A3E635',
  limeSoft: 'rgba(163, 230, 53, 0.16)',
  limeBorder: 'rgba(163, 230, 53, 0.35)',
  amber: '#FACC15',
  amberSoft: 'rgba(250, 204, 21, 0.16)',
  amberBorder: 'rgba(250, 204, 21, 0.35)',
  fuchsia: '#E879F9',
  fuchsiaSoft: 'rgba(232, 121, 249, 0.16)',
  fuchsiaBorder: 'rgba(232, 121, 249, 0.35)',
}

/** Shadows (subtle / card / elevated) as CSS box-shadows, tinted with shadowTint. */
const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')
const buildShadows = (tint: string) => {
  const rgb = hexToRgb(tint)
  return {
    shadowSubtle: `0 2px 8px rgba(${rgb}, 0.06)`,
    shadowCard: `0 8px 18px rgba(${rgb}, 0.09)`,
    shadowElevated: `0 18px 30px rgba(${rgb}, 0.16)`,
  }
}
const SHADOW_VARS = { light: buildShadows(LIGHT.shadowTint), dark: buildShadows(DARK.shadowTint) }

/** Old web token names kept so existing screens keep working. */
const ALIASES: Record<string, string> = {
  pageBg: 'background',
  segBg: 'mutedFill',
  divider: 'borderSoft',
  subtle: 'textMuted',
  muted: 'textPlaceholder',
  headerBg: 'mutedFill',
  headerText: 'accentFg',
  red: 'error',
  redSoft: 'errorSoft',
  redRow: 'errorSoft',
  orange: 'warning',
  orangeSoft: 'warningSoft',
  green: 'success',
  greenSoft: 'successSoft',
}

/** { token: 'var(--c-token)' } – use in inline styles; works in light and dark. */
export const COLORS: Record<string, string> = Object.fromEntries(
  [...Object.keys(LIGHT), ...Object.keys(ALIASES)].map((k) => [
    k,
    `var(--c-${ALIASES[k] || k})`,
  ]),
)

export const SHADOWS = {
  subtle: 'var(--c-shadowSubtle)',
  card: 'var(--c-shadowCard)',
  elevated: 'var(--c-shadowElevated)',
}

const cssVars = (palette: Record<string, string>) =>
  Object.entries(palette)
    .map(([k, v]) => `--c-${k}:${v}`)
    .join(';')

/** Both palettes as CSS, put in <head> by app/layout.tsx. The `dark` class on <html> picks the dark one. */
export const THEME_CSS =
  `:root{color-scheme:light;${cssVars({ ...LIGHT, ...SHADOW_VARS.light })}}` + `:root.dark{color-scheme:dark;${cssVars({ ...DARK, ...SHADOW_VARS.dark })}}`

export const THEME_KEY = 'baikalsphere.themeMode'

/** Runs before the first paint, so a dark-mode user never sees a light flash. */
export const THEME_SCRIPT = `try{if(localStorage.getItem('${THEME_KEY}')==='dark')document.documentElement.classList.add('dark')}catch{}`
