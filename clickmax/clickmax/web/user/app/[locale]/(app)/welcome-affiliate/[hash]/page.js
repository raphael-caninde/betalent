import { WelcomeAffiliate } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.WelcomeAffiliate.title,
  }
}

export default function WelcomeAffiliatePage () {
  return (
    <div className="content-container">
      <WelcomeAffiliate.Header />
      <WelcomeAffiliate.Body />
    </div>
  )
}
