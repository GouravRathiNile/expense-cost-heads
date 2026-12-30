/** Baikalsphere logo mark: navy rounded square with a "B". */
export default function BrandMark({ size = 40 }: { size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-xl bg-primary font-extrabold text-primaryFg"
      style={{ width: size, height: size, fontSize: size * 0.45 }}
    >
      B
    </span>
  )
}
