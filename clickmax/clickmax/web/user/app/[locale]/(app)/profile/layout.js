import { Profile } from '@/components/organisms/App'

export default function LocalLayout ({ children }) {
  return (
    <div className="content-container bg-gray-base">
      <Profile.Header />

      {children}
    </div>
  )
}
