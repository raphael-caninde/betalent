import WorkflowEditorIframe from '@/components/organisms/App/WorkflowEditor/Iframe'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Workflow.titlePage}`,
  }
}

export default function WorkflowEditorPage () {
  return <WorkflowEditorIframe />
}
