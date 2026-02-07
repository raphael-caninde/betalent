import { CreateEmail } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.CreateEmail.Header.title
  }
}

export default function CreateEmailPage () {
  return (
    <div className='content-container'>
      <CreateEmail.Header />
      <CreateEmail.CreateBody />
    </div>
  )
}
