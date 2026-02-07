import { CreateMessage } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.TemplatesWorkflow.Header.title
  }
}

export default function CreateMessagePage () {
  return (
    <div className='content-container'>
      <CreateMessage.Header />
      <CreateMessage.Body />
    </div>
  )
}
