import { Welcome } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.Welcome.title,
  }
}

export default function WelcomePage () {
  return (
    <div className='content-container'>
      <Welcome.Header />
      <Welcome.Body />
    </div>
  )
}
