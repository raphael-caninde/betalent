import { ProjectSettings } from '@/components/organisms/App'

export default function LocalLayout ({ children }) {
  return (
    <div className="content-container">
      <ProjectSettings.Header />

      {children}
    </div>
  )
}
