import { useLocale } from '@/hooks'
import { MarketplaceDetails } from '../../../../../components/organisms/App'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Marketplace.titlePage,
  }
}

export default function MarketplacePage () {
  return (
    <div className="content-container">
      <MarketplaceDetails.Header />
      <MarketplaceDetails.Body />
    </div>
  )
}
