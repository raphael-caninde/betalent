import { Dashboard } from '@/components/organisms/App'

export const metadata = {
  title: 'Dashboard'
}

export default function DashboardPage () {
  return (
    <div className='content-container'>
      <Dashboard.Header />
      <Dashboard.Body />
    </div>
  )
}
