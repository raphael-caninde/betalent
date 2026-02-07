import { CreateWhatsApp } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.CreateWhatsApp.Header.title
  }
}

export default function CreateWhatsAppPage () {
  return (
    <div className='content-container'>
      <CreateWhatsApp.Header />
      <CreateWhatsApp.Body />
    </div>
  )
}
