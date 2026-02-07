import { ImportWorkflow } from '@/components/organisms/App'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: messages.ImportWorkflow.titlePage
  }
}

export default function ImportWorkflowTokenPage () {
  return (
    <div className='flex justify-center flex-wrap w-full h-full'>
      <ImportWorkflow.Body />
    </div>
  )
}
