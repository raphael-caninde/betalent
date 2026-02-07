import { Integrations } from '@/components/organisms/App'

export async function generateMetadata () {
  return {
    title: 'Integrations',
  }
}

export default async function IntegrationsPage () {
  return (
    <div className='content-container'>
      <Integrations.Header />
      <div className='content-body'>
        <Integrations.Body />
      </div>
    </div>
  )
}
