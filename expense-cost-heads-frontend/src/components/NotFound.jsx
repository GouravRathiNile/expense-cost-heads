import { useNavigate } from 'react-router-dom'
import { LuSearchX } from 'react-icons/lu'
import Button from './Button'
import NoData from './NoData'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <NoData icon={LuSearchX} text="Page not found" className="py-24">
      <div className="mt-2 flex gap-2">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          Go back
        </Button>
        <Button onClick={() => navigate('/')}>Home</Button>
      </div>
    </NoData>
  )
}
