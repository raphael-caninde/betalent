import { TemplatesWorkflow } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.TemplatesWorkflow.Header.title
  }
}

export default function TemplatesWorkflowPage () {
  return (
    <div className='content-container'>
      <TemplatesWorkflow.Header />
      <TemplatesWorkflow.Body />
    </div>
  )
}
