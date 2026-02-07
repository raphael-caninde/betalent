import { DomainsSettings } from '@/components/organisms/App'

export default function LocalLayout ({ children }) {
  return (
    <div className='content-container'>
      <DomainsSettings.Header />
      {children}
    </div>
  )
}
