import { COLORS, SHADOWS } from './src/theme/theme.js'

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // Theme colours are CSS variables (see src/theme/theme.js). Opacity modifiers like bg-primary/50 don't work on them.
      // Only UI_THEME.md colours (plus white/black/transparent from Tailwind).
      colors: { ...COLORS },
      fontFamily: {
        // Arial Nova where installed (Windows 10/11), otherwise Arial / Helvetica. No web font download.
        sans: ['"Arial Nova"', 'Arial', 'Helvetica', 'sans-serif'],
      },
      // Compact type (UI_THEME: 13px body)
      fontSize: {
        '2xs': ['10px', '14px'],
        xs: ['11px', '15px'],
        sm: ['13px', '18px'],
        base: ['14px', '20px'],
        lg: ['16px', '22px'],
        xl: ['18px', '24px'],
        '2xl': ['22px', '28px'],
        '3xl': ['28px', '34px'],
        '4xl': ['36px', '40px'],
      },
      boxShadow: {
        subtle: SHADOWS.subtle,
        card: SHADOWS.card,
        elevated: SHADOWS.elevated,
      },
      borderRadius: { sheet: '22px' },
      height: { btn: '44px' },
      maxWidth: { content: '1280px' },
    },
  },
  plugins: [],
}
