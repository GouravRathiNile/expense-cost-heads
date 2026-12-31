'use client'

import toast, { Toaster } from 'react-hot-toast'
import { LuCircleCheck, LuTriangleAlert, LuX } from 'react-icons/lu'

/** Dark messages at the bottom right. Errors stay longer. */
export default function Toasts() {
  return (
    <Toaster position="bottom-right" containerStyle={{ inset: 20 }} gutter={10} toastOptions={{ success: { duration: 3800 }, error: { duration: 7000 } }}>
      {(t) => (
        <div className={`flex max-w-[380px] items-start gap-2.5 rounded-input bg-toast px-3.5 py-3 text-white shadow-3 transition-opacity ${t.visible ? 'animate-in' : 'opacity-0'}`} {...t.ariaProps}>
          {t.type === 'error' ? <LuTriangleAlert size={16} className="mt-0.5 shrink-0 text-red-400" /> : <LuCircleCheck size={16} className="mt-0.5 shrink-0 text-green-400" />}
          <span className="min-w-0 break-words">{t.message as string}</span>
          <button type="button" aria-label="Dismiss" onClick={() => toast.dismiss(t.id)} className="ml-auto mt-0.5 shrink-0 text-slate-400 hover:text-white">
            <LuX size={16} />
          </button>
        </div>
      )}
    </Toaster>
  )
}
