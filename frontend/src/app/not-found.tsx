import Link from 'next/link'
import { LuSearchX } from 'react-icons/lu'
import NoData from '../components/NoData'

export default function NotFoundPage() {
  return (
    <NoData icon={LuSearchX} text="Page not found">
      <Link href="/" className="font-semibold text-brandText hover:underline">
        Back to Home
      </Link>
    </NoData>
  )
}
