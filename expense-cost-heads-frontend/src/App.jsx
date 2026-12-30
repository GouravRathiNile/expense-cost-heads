import { Suspense } from 'react'
import { BrowserRouter, useRoutes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Loader from './components/Loader'
import { appRoutes } from './routes'

function AppRoutes() {
  return useRoutes(appRoutes)
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<Loader className="h-full" />}>
            <AppRoutes />
          </Suspense>
          <Toaster
            position="bottom-center"
            toastOptions={{
              style: {
                borderRadius: 22,
                fontSize: 13,
                padding: '10px 14px',
                background: 'var(--c-surface)',
                color: 'var(--c-text)',
                border: '1px solid var(--c-border)',
                boxShadow: 'var(--c-shadowElevated)',
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
