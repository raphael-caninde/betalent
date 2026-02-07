import { Marketplace } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Profile.titlePage,
  }
}

export default function MarketplacePage () {
  return (
    <div className="content-container">
      <Marketplace.Header />
      <Marketplace.Body />
    </div>
  )
}
