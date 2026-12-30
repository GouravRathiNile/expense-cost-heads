import { lazy } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import AppLayout from './layout/AppLayout'
import Home from './screens/Home/Home'
import NotFound from './components/NotFound'

const Login = lazy(() => import('./screens/Login/Login'))
const Profile = lazy(() => import('./screens/Profile/Profile'))

/** Sends logged-out users to /login and remembers where they wanted to go. */
function RequireAuth({ children }) {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

/** Logged-in users never see the login page. */
function GuestOnly({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" replace /> : children
}

/**
 * Every module exports its routes from src/screens/Modules/<ModuleName>/routes.jsx:
 *   export default [{ path: '/amc', element: <AmcList /> }, { path: '/amc/:id', element: … }]
 * They are picked up automatically here – no manual import needed.
 */
const moduleRouteFiles = import.meta.glob('./screens/Modules/*/routes.jsx', { eager: true })
export const moduleRoutes = Object.values(moduleRouteFiles).flatMap((m) => m.default || [])

export const appRoutes = [
  {
    path: '/login',
    element: (
      <GuestOnly>
        <Login />
      </GuestOnly>
    ),
  },
  {
    path: '/',
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <Home /> },
      { path: '/profile', element: <Profile /> },
      ...moduleRoutes,
      { path: '*', element: <NotFound /> },
    ],
  },
]
