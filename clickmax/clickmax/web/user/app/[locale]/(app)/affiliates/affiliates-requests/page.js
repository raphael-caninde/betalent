import { Affiliates } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()

  const messages = await getMessages()

  return {
    title: messages.Affiliates.titlePage,
  }
}

export default function AffiliatesRequestsPage () {
  return (
    <div className="content-container">
      <Affiliates.Header />

      <Affiliates.AffiliatesRequests />
    </div>
  )
}
