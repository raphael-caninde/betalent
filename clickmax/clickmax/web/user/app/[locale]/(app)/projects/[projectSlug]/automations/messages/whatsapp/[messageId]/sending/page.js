import { WhatsAppSending } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.WhatsAppSending.Header.title
  }
}

export default function WhatsAppSendingPage () {
  return (
    <div className='content-container'>
      <WhatsAppSending.Header />
      <WhatsAppSending.Body />
    </div>
  )
}
