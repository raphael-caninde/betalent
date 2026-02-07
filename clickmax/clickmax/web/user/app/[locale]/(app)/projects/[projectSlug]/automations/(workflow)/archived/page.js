import { Automations } from '@/components/organisms/App'

import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.TemplatesWorkflow.Header.title
  }
}

export default function ArchivedWorkflowPage () {
  return (
    <div className='content-container'>
      <Automations.Archived.Header />
      <Automations.Archived.Body />
    </div>
  )
}
