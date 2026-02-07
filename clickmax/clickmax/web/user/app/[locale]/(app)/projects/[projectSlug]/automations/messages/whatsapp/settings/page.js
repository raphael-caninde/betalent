import { WhatsAppSettings } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.ConfigWhatsApp.Header.title
  }
}

export default function WhatsAppSettingsPage () {
  return (
    <div className='content-container'>
      <WhatsAppSettings.Header />
      <WhatsAppSettings.Body />
    </div>
  )
}
