import type { Config } from 'tailwindcss'
import { COLORS, SHADOWS } from './src/lib/theme'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    // Breakpoints of the design system (its max-widths 600 / 760 / 960 / 1280, plus 1).
    screens: { sm: '601px', md: '761px', lg: '961px', xl: '1281px' },
    extend: {
      // Theme colours are CSS variables (see src/lib/theme.ts). Opacity modifiers like bg-brand/50 don't work on them.
      colors: { ...COLORS },
      fontFamily: { sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'] },
      fontSize: {
        '2xs': ['10.5px', '15px'],
        xs: ['12px', '17px'],
        sm: ['12.5px', '18px'],
        base: ['14px', '21px'],
        lg: ['15px', '22px'],
        xl: ['22px', '27.5px'],
      },
      boxShadow: SHADOWS,
      borderRadius: { card: '16px', panel: '12px', input: '10px' },
      width: { side: '252px', 'side-collapsed': '72px' },
      margin: { side: '252px', 'side-collapsed': '72px' },
      height: { top: '60px' },
      maxWidth: { content: '1520px' },
    },
  },
  plugins: [],
}

export default config
