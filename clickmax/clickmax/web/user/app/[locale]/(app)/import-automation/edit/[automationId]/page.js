import WorkflowEditorImport from '@/components/organisms/App/WorkflowEditor/Import'
import { useLocale } from '@/hooks'

export async function generateMetadata () {
  const { getMessages } = useLocale()
  const messages = await getMessages()

  return {
    title: `${messages.Workflow.titlePage}`,
  }
}

export default function WorkflowEditorPage () {
  return <WorkflowEditorImport />
}
