import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import AppShell from '../components/AppShell'
import { THEME_CSS, THEME_SCRIPT } from '../lib/theme'
import './globals.css'

export const metadata: Metadata = { title: 'Baikalsphere', icons: '/favicon.svg' }

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // suppressHydrationWarning: THEME_SCRIPT may add the `dark` class before React starts.
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: THEME_CSS }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}
