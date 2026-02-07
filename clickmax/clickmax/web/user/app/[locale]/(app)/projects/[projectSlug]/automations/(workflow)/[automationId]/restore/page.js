import WorkflowRestoreIframe from '@/components/organisms/App/WorkflowEditor/Restore'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Workflow.titlePage}`,
  }
}

export default function WorkflowEditorPage () {
  return <WorkflowRestoreIframe />
}
