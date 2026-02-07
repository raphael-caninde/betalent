import { WelcomePartner } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Welcome.title,
  }
}

export default function PartnerPage () {
  return (
    <div className='content-container'>
      <WelcomePartner.Header />
      <WelcomePartner.Body />
    </div>
  )
}
