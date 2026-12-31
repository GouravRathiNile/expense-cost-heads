/**
 * Baikalsphere logo mark: the shape of public/favicon.svg, always in its dark-background colours (white disc, navy wave).
 * Drawn here because the favicon file switches colours with the computer's theme, while the sidebar is always dark.
 */
export default function BrandMark() {
  return (
    <svg viewBox="2 2 60 60" width={34} height={34} aria-hidden className="shrink-0">
      <circle cx="32" cy="32" r="30" fill="#FFFFFF" />
      <path
        fill="#141E36"
        d="M8 41 C8 24 19 11 34 11 C47 11 56 21 56 33 C56 42 50 47.5 43 47 C37.5 46.5 35 42 37 38.5 C39 35.5 43.5 35.5 45 38.5 C47 32 43 25 35 25 C24 25 15 32 8 41 Z"
      />
    </svg>
  )
}
