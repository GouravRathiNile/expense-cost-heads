import { useNavigate } from 'react-router-dom'
import { LuArrowLeft } from 'react-icons/lu'
import { IconButton } from './Button'

/**
 * Page header like the mobile app.
 * actions: [{ icon, onPress, active, activeIcon, title }]
 */
export default function ScreenHeader({ title, highlight, subtitle, onBack, showBack = true, actions = [], className = '', children }) {
  const navigate = useNavigate()
  return (
    <div className={`mb-5 flex flex-wrap items-center gap-3 ${className}`}>
      {showBack && <IconButton icon={LuArrowLeft} title="Back" onClick={onBack || (() => navigate(-1))} />}
      <div className="min-w-0 flex-1">
        <h1 className="break-words text-xl font-extrabold tracking-tight text-textStrong">
          {title}
          {highlight && <span className="text-primary"> {highlight}</span>}
        </h1>
        {subtitle && <p className="break-words text-sm text-subtle">{subtitle}</p>}
      </div>
      {(children || actions.length > 0) && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {children}
          {actions.map((a, i) => (
            <IconButton key={a.title ?? i} icon={a.icon} activeIcon={a.activeIcon} active={a.active} title={a.title} onClick={a.onPress} />
          ))}
        </div>
      )}
    </div>
  )
}
