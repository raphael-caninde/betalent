import { AffiliateDetails } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Affiliates.titlePage,
  }
}

export default function MyAffiliatesPage () {
  return (
    <div className="content-container">
      <AffiliateDetails.Header />

      <AffiliateDetails.Body />
    </div>
  )
}
