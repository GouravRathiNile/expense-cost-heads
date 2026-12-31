import { LuTriangleAlert } from 'react-icons/lu'

/** Red box at the top of a form that could not be saved. */
export default function FormError({ text }: { text: string }) {
  if (!text) return null
  return (
    <p role="alert" className="mb-3.5 flex items-start gap-2.5 rounded-[9px] border border-noticeBadLine bg-noticeBad px-3.5 py-[11px] text-noticeBadText">
      <LuTriangleAlert size={16} className="mt-0.5 shrink-0" />
      {text}
    </p>
  )
}
