import { DomainsSettings } from '@/components/organisms/App'
import { useLocale } from '@/hooks'
import { DomainsApi } from '@/api'

export async function generateMetadata ({ params }) {
  const { domainId } = params
  const domain = await DomainsApi.show({ domainId })
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Domains.titlePage} ${domain?.name} (${messages.DomainSetting.Details.title})`,
  }
}

export default function DetailsSettingPage () {
  return (
    <div className='content-body'>
      <DomainsSettings.DetailsBody />
    </div>
  )
}
