import { EmailSettingsRegister } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.ConfigEmail.Header.title
  }
}

export default function EmailSettingsPage () {
  return (
    <div className='content-container'>
      <EmailSettingsRegister.Header />
      <EmailSettingsRegister.Body />
    </div>
  )
}
