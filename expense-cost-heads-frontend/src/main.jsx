import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { applyPalette } from './theme/theme'
import { getSavedMode, resolveMode } from './context/ThemeContext'

// Paint the right palette before the first render (no light flash in dark mode).
applyPalette(resolveMode(getSavedMode()))

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
