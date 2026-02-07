import { FunnelDefinitions } from '@/components/organisms/App'
import { useLocale } from '@/hooks'
import { FunnelsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { projectSlug, funnelPath } = params
  const funnel = await FunnelsApi.show({ projectSlug, funnelPath })
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Funnels.titlePage} (${funnel?.name})`,
  }
}

export default function FunnelDefinitionsPage () {
  return (
    <div className='content-container'>
      <FunnelDefinitions.Header/>
      <FunnelDefinitions.Body />
    </div>
  )
}
