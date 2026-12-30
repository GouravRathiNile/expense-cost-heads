/**
 * Page / section loader: our favicon in the middle (gently breathing), two rings spinning around it
 * (outer clockwise, inner the other way), and "Loading" with bouncing dots below.
 * `text` replaces "Loading". `inline` = small spinner for buttons / rows (unchanged).
 */
export default function Loader({ text = 'Loading', inline = false, className = '' }) {
  if (inline) {
    return <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
  }
  return (
    <div className={`flex flex-col items-center justify-center gap-4 py-16 ${className}`} role="status" aria-live="polite">
      <div className="relative flex h-20 w-20 items-center justify-center">
        {/* soft halo */}
        <span className="bs-loader-halo absolute inset-2 rounded-full bg-primarySoft" />
        {/* outer ring */}
        <span className="absolute inset-0 animate-spin rounded-full border-[3px] border-transparent border-r-primary border-t-primary [animation-duration:1.1s]" />
        {/* inner ring, opposite way */}
        <span className="bs-loader-rev absolute inset-[7px] rounded-full border-2 border-transparent border-b-primary border-l-primary opacity-60" />
        {/* favicon */}
        <img src="/favicon.svg" alt="" aria-hidden className="bs-loader-breathe relative h-9 w-9 rounded-full shadow-card" />
      </div>
      <p className="flex items-end gap-1 text-sm font-semibold text-subtle">
        {text}
        <span className="mb-[5px] flex gap-[3px]" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className="bs-loader-dot h-1 w-1 rounded-full bg-primary" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </span>
      </p>
    </div>
  )
}
