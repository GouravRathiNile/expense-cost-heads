import dayjs from 'dayjs'
import { mockRequest } from '../Common/fakeApi'

// Dummy notifications for the header bell. `path` (optional) opens that screen on click.
const ago = (minutes) => dayjs().subtract(minutes, 'minute').format('YYYY-MM-DDTHH:mm:ss')

let NOTIFICATIONS = [
  { id: 1, title: 'New restaurant feedback', message: 'Rooftop Grill received an Excellent rating.', createdAt: ago(12), read: false, path: '/restaurant-feedback' },
  { id: 2, title: 'Average rating alert', message: 'Spice Route got 2 Average ratings yesterday.', createdAt: ago(95), read: false, path: '/restaurant-feedback' },
  { id: 3, title: 'Daily report ready', message: 'Restaurant Feedback report for yesterday is ready.', createdAt: ago(60 * 20), read: true, path: '/restaurant-feedback' },
]

// TODO: API – GET notifications for the user
export const getNotifications = () => mockRequest(NOTIFICATIONS, 400)

// TODO: API – POST mark one notification as read
export const markRead = (id) => {
  NOTIFICATIONS = NOTIFICATIONS.map((n) => (n.id === id ? { ...n, read: true } : n))
  return mockRequest({ success: true }, 200)
}

// TODO: API – POST mark all notifications as read
export const markAllRead = () => {
  NOTIFICATIONS = NOTIFICATIONS.map((n) => ({ ...n, read: true }))
  return mockRequest({ success: true }, 200)
}
