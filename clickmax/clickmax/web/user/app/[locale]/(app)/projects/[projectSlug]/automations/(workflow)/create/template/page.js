import { CreateTemplate } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.TemplatesWorkflow.Header.title
  }
}

export default function CreateWorkflowPage () {
  return (
    <div className='content-container'>
      <CreateTemplate.Header />
      <CreateTemplate.Body />
    </div>
  )
}
