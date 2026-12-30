import Link from 'next/link'
import { LuSearchX } from 'react-icons/lu'
import NoData from '../components/NoData'

export default function NotFoundPage() {
  return (
    <NoData icon={LuSearchX} text="Page not found" className="py-24">
      <Link href="/" className="mt-2 text-sm font-semibold text-primary hover:underline">
        Back to Home
      </Link>
    </NoData>
  )
}
